import { z } from 'zod';

export const MONGO_ID_REGEX = /^[0-9a-fA-F]{24}$/;
export const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
export const EG_SA_PHONE_REGEX =
  /^(?:(?:\+|00)?20|0)1[0125]\d{8}$|^(?:(?:\+|00)?966|0)5\d{8}$/;

export const mongoIdSchema = (label = 'ID') =>
  z.string().regex(MONGO_ID_REGEX, `Invalid ${label} id format`);

export const idParamSchema = (label = 'resource') =>
  z.object({
    params: z.object({
      id: mongoIdSchema(label)
    })
  });

export const hexColorSchema = z
  .string()
  .trim()
  .regex(HEX_COLOR_REGEX, 'Invalid hexCode format (expected #FFF or #FFFFFF)')
  .transform((val) => val.toUpperCase());

export const phoneSchema = z
  .string()
  .trim()
  .regex(
    EG_SA_PHONE_REGEX,
    'Invalid phone number (only Egyptian and Saudi mobile numbers are accepted)'
  );

export const localizedTextSchema = (label: string, min: number, max: number) =>
  z.preprocess(
    (val) => {
      if (typeof val === 'string' && val.trim().startsWith('{')) {
        try {
          return JSON.parse(val);
        } catch {
          return val;
        }
      }
      return val;
    },
    z.object({
      en: z
        .string()
        .trim()
        .min(min, `${label} (en) must be at least ${min} characters`)
        .max(max, `${label} (en) must be at most ${max} characters`),
      ar: z
        .string()
        .trim()
        .min(min, `${label} (ar) must be at least ${min} characters`)
        .max(max, `${label} (ar) must be at most ${max} characters`)
    })
  );
