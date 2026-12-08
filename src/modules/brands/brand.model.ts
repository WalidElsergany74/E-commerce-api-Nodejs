import mongoose, { Schema, type Document } from 'mongoose';
import { getBaseUrl } from '../../shared/utils/uploads';

export interface IBrand extends Document {
  name: string;
  slug?: string;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

const brandSchema = new Schema<IBrand>(
  {
    name: {
      type: String,
      required: [true, 'Brand name is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Too short name'],
      maxlength: [32, 'Too long brand name']
    },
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
