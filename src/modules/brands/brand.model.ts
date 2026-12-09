import mongoose, { Schema, type Document } from 'mongoose';
import { getBaseUrl } from '../../shared/utils/uploads';
import {
  localizedField,
  type LocalizedText
} from '../../shared/utils/localize';

export interface IBrand extends Document {
  name: LocalizedText;
  slug?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const brandSchema = new Schema<IBrand>(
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

const setImageURL = (doc: IBrand) => {
  if (doc.image && !doc.image.startsWith('http')) {
    const baseUrl = getBaseUrl();
    const imageUrl = `${baseUrl}/brands/${doc.image}`;
    doc.image = imageUrl;
  }
};

brandSchema.post('init', (doc: IBrand) => {
  setImageURL(doc);
});

brandSchema.post('save', (doc: IBrand) => {
  setImageURL(doc);
});

const BrandModel = mongoose.model<IBrand>('Brand', brandSchema);

export default BrandModel;
