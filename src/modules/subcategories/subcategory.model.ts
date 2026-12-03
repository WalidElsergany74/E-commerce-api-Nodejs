import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ISubCategory extends Document {
  name: string;
  slug?: string;
  category: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const subCategorySchema = new Schema<ISubCategory>(
  {
    name: {
      type: String,
      required: [true, 'Subcategory name is required'],
      unique: true,
      trim: true,
      minlength: [2, 'Too short name'],
      maxlength: [32, 'Too long name']
    },
    slug: {
      type: String,
      lowercase: true
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Subcategory must belong to a category']
    }
  },
  { timestamps: true }
);

const SubCategoryModel = mongoose.model<ISubCategory>(
  'subCategory',
  subCategorySchema
);

export default SubCategoryModel;
