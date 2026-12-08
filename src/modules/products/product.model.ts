import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { getBaseUrl } from '../../shared/utils/uploads';

export interface IProduct extends Document {
  title: string;
  slug: string;
  description: string;
  stock: number;
  price: number;
  priceAfterDiscount?: number;
  sold: number;
  imageCover: string;
  ratingsAvg: number;
  ratingCount: number;
  images: string[];
  colors: Types.ObjectId[];
  sizes: Types.ObjectId[];
  brand?: Types.ObjectId;
  category: Types.ObjectId;
  subcategory: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    title: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      minlength: [2, 'Product name is too short'],
      maxlength: [100, 'Product name is too long']
    },
    slug: {
      type: String,
      trim: true,
      required: true,
      lowercase: true
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      minlength: [10, 'Product description is too short'],
      maxlength: [800, 'Product description is too long']
    },
    stock: {
      type: Number,
      required: [true, 'Product stock is required']
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      max: [200000, 'Too long product price']
    },
    priceAfterDiscount: {
      type: Number
    },
    sold: {
      type: Number,
      default: 0
    },
    imageCover: {
      type: String,
      required: [true, 'Product image is required']
    },
    ratingsAvg: {
      type: Number,
      default: 0,
      min: [0, 'Rating must be above or equal 0'],
      max: [5, 'Rating must be below or equal 5.0']
    },
    ratingCount: {
      type: Number,
      default: 0
    },
    images: [String],
    colors: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Color'
      }
    ],
    brand: {
      type: Schema.Types.ObjectId,
      ref: 'Brand'
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Product must belong to a category']
    },
    subcategory: [
      {
        type: Schema.Types.ObjectId,
        ref: 'subCategory'
      }
    ],
    sizes: {
      type: [
        {
          type: Schema.Types.ObjectId,
          ref: 'Size'
        }
      ],
      required: [true, 'Product must have at least one size'],
      validate: {
        validator: (val: Types.ObjectId[]) =>
          Array.isArray(val) && val.length > 0,
        message: 'Product must have at least one size'
      }
    }
  },
  {
    timestamps: true,
    id: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

productSchema.virtual('reviews', {
  ref: 'Review',
  foreignField: 'product',
  localField: '_id'
});

const setImageURL = (doc: IProduct) => {
  const baseUrl = getBaseUrl();
  if (doc.imageCover && !doc.imageCover.startsWith('http')) {
    const imageUrl = `${baseUrl}/products/${doc.imageCover}`;
    doc.imageCover = imageUrl;
  }
  if (doc.images) {
    const imagesList: string[] = [];
    doc.images.forEach((image) => {
      const imageUrl = image.startsWith('http')
        ? image
        : `${baseUrl}/products/${image}`;
      imagesList.push(imageUrl);
    });
    doc.images = imagesList;
  }
};

productSchema.post('init', (doc: IProduct) => {
  setImageURL(doc);
});

productSchema.post('save', (doc: IProduct) => {
  setImageURL(doc);
});
const ProductModel = mongoose.model<IProduct>('Product', productSchema);

export default ProductModel;
