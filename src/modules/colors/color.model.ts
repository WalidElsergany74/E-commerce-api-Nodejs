import mongoose, { Schema, type Document } from 'mongoose';
import slugify from 'slugify';

export interface IColor extends Document {
  name: string;
  slug?: string;
  hexCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const colorSchema = new Schema<IColor>(
  {
    name: {
      type: String,
      trim: true,
      unique: true,
      required: [true, 'Color name is required'],
      minlength: [2, 'Color name must be 2 characters at least'],
      maxlength: [32, 'Color name must be equal or less than 32 characters']
    },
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
  if (this.name) {
    this.slug = slugify(this.name, { lower: true });
  }
});

const ColorModel = mongoose.model<IColor>('Color', colorSchema);

export default ColorModel;
