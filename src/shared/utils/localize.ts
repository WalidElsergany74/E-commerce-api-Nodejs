import { Types } from 'mongoose';

export interface LocalizedText {
  en: string;
  ar: string;
}

export const localizedField = (min: number, max: number, unique = false) => ({
  en: {
    type: String,
    required: true,
    trim: true,
    unique,
    minlength: min,
    maxlength: max
  },
  ar: {
    type: String,
    required: true,
    trim: true,
    unique,
    minlength: min,
    maxlength: max
  }
});

const isLocalized = (obj: Record<string, any>): boolean => {
  const keys = Object.keys(obj);
  return (
    keys.length > 0 &&
    keys.length <= 2 &&
    keys.every((k) => k === 'en' || k === 'ar') &&
    keys.some((k) => typeof obj[k] === 'string')
  );
};

export const localizeData = (data: any, lang = 'ar', raw = false): any => {
  if (!data || typeof data !== 'object') return data;
  if (
    data instanceof Date ||
    data instanceof Types.ObjectId ||
    data._bsontype === 'ObjectId'
  ) {
    return data;
  }
  if (Array.isArray(data)) {
    return data.map((item) => localizeData(item, lang, raw));
  }

  const obj = typeof data.toJSON === 'function' ? data.toJSON() : data;
  if (!raw && isLocalized(obj)) {
    return obj[lang] || obj.ar || obj.en || '';
  }

  const out: Record<string, any> = {};
  for (const key of Object.keys(obj)) {
    out[key] = localizeData(obj[key], lang, raw);
  }
  return out;
};
