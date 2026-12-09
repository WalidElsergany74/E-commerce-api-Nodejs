import mongoose, { Schema, type Document } from 'mongoose';
import slugify from 'slugify';
import {
  localizedField,
  type LocalizedText
} from '../../shared/utils/localize';

export interface IColor extends Document {
  name: LocalizedText;
  slug?: string;
  hexCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const colorSchema = new Schema<IColor>(
  {
    name: localizedField(2, 50, true),
    slug: {
      type: String,
      lowercase: true
    },
    hexCode: {
      type: String,
      trim: true,
      unique: true,
      uppercase: true,
      required: [true, 'Color hexCode is required'],
      minlength: [4, 'Color hexCode must be at least 4 characters (e.g. #FFF)'],
      maxlength: [
        7,
        'Color hexCode must be at most 7 characters (e.g. #FFFFFF)'
      ]
    }
  },
  { timestamps: true }
);

// Mongoose 9 pre-save hook (no `next` callback)
colorSchema.pre('save', function () {
  const source = typeof this.name === 'string' ? this.name : this.name?.en;
  if (source) {
    this.slug = slugify(source, { lower: true });
  }
});

const ColorModel = mongoose.model<IColor>('Color', colorSchema);

export default ColorModel;
