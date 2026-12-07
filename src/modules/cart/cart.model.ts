import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ICartItem {
  _id: Types.ObjectId;
  product: Types.ObjectId;
  color?: string;
  size?: string;
  quantity: number;
  price: number;
}

export interface ICart extends Document {
  cart_items: ICartItem[];
  totalCartPrice: number;
  totalCartPriceAfterDiscount?: number;
  user: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const cartItemSchema = new Schema<ICartItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required']
    },
    color: {
      type: String,
      trim: true
    },
    size: {
      type: String,
      trim: true
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'Quantity must be at least 1']
    },
    price: {
      type: Number,
      required: [true, 'Item price is required']
    }
  },
  { _id: true }
);

export const CartSchema = new Schema<ICart>(
  {
    cart_items: {
      type: [cartItemSchema],
      default: []
    },
    totalCartPrice: {
      type: Number,
      default: 0
    },
    totalCartPriceAfterDiscount: {
      type: Number
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Cart must belong to a user'],
      unique: true
    }
  },
  { timestamps: true }
);

const CartModel = mongoose.model<ICart>('Cart', CartSchema);

export default CartModel;
