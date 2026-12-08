import mongoose, { Schema, type Document } from 'mongoose';
import { getBaseUrl } from '../../shared/utils/uploads';

export interface ICategory extends Document {
  name: string;
  slug?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Too short name'],
      maxlength: [32, 'Too long category name']
    },
    slug: {
      type: String,
      lowercase: true
    },
    image: String
  },
  { timestamps: true }
);
const setImageURL = (doc: ICategory) => {
  if (doc.image && !doc.image.startsWith('http')) {
    const baseUrl = getBaseUrl();
    const imageUrl = `${baseUrl}/categories/${doc.image}`;
    doc.image = imageUrl;
  }
};

categorySchema.post('init', (doc: ICategory) => {
  setImageURL(doc);
});

categorySchema.post('save', (doc: ICategory) => {
  setImageURL(doc);
});

const CategoryModel = mongoose.model<ICategory>('Category', categorySchema);

export default CategoryModel;
