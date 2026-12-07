import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IOrderItem {
  product: Types.ObjectId;
  color?: string;
  size?: string;
  quantity: number;
  price: number;
}

export interface IShippingAddress {
  details?: string;
  city?: string;
  phone?: string;
  postalCode?: string;
}

export interface IOrder extends Document {
  user: Types.ObjectId;
  cart_items: IOrderItem[];
  taxPrice: number;
  shippingPrice: number;
  shippingAddress?: IShippingAddress;
  totalOrderPrice: number;
  paymentMethodType: 'cash' | 'card';
  isPaid: boolean;
  paidAt?: Date;
  isDelivered: boolean;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export const OrderSchema = new Schema<IOrder>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Order must belong to a user']
    },
    cart_items: [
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
          required: [true, 'Item quantity is required'],
          min: [1, 'Quantity must be at least 1']
        },
        price: {
          type: Number,
          required: [true, 'Item price is required']
        }
      }
    ],
    taxPrice: {
      type: Number,
      default: 0
    },
    shippingPrice: {
      type: Number,
      default: 0
    },
    shippingAddress: {
      details: { type: String, trim: true },
      city: { type: String, trim: true },
      phone: { type: String, trim: true },
      postalCode: { type: String, trim: true }
    },
    totalOrderPrice: {
      type: Number,
      required: [true, 'Total order price is required']
    },
    paymentMethodType: {
      type: String,
      enum: ['cash', 'card'],
      default: 'cash'
    },
    isPaid: {
      type: Boolean,
      default: false
    },
    paidAt: {
      type: Date
    },
    isDelivered: {
      type: Boolean,
      default: false
    },
    deliveredAt: {
      type: Date
    }
  },
  { timestamps: true }
);

const OrderModel = mongoose.model<IOrder>('Order', OrderSchema);

export default OrderModel;
