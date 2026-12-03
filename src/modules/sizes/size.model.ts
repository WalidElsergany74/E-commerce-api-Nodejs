import mongoose, { Schema, type Document } from 'mongoose';

export interface ISize extends Document {
  name: string;
  slug?: string;
  createdAt: Date;
  updatedAt: Date;
}

const sizeSchema = new Schema<ISize>(
  {
    name: {
      type: String,
      required: [true, 'Size name is required'],
      unique: true,
      trim: true,
      maxlength: [15, 'Size name must be at most 15 characters']
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true
    }
  },
  { timestamps: true }
);

const SizeModel = mongoose.model<ISize>('Size', sizeSchema);

export default SizeModel;
