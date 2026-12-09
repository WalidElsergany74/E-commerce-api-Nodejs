import mongoose, { Schema, type Document } from 'mongoose';
import { getBaseUrl } from '../../shared/utils/uploads';
import {
  localizedField,
  type LocalizedText
} from '../../shared/utils/localize';

export interface ICategory extends Document {
  name: LocalizedText;
  slug?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: localizedField(2, 50, true),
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
