import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  localizedField,
  type LocalizedText
} from '../../shared/utils/localize';

export interface ISubCategory extends Document {
  name: LocalizedText;
  slug?: string;
  category: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const subCategorySchema = new Schema<ISubCategory>(
  {
    name: localizedField(2, 50, true),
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
