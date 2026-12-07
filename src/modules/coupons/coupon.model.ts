import mongoose, { Schema, type Document } from 'mongoose';

export interface ICoupon extends Document {
  name: string;
  expire: Date;
  discount: number;
  createdAt: Date;
  updatedAt: Date;
}

const couponSchema = new Schema<ICoupon>(
  {
    name: {
      type: String,
      trim: true,
      uppercase: true,
      required: [true, 'Coupon name is required'],
      unique: true
    },
    expire: {
      type: Date,
      required: [true, 'Coupon expire date is required']
    },
    discount: {
      type: Number,
      required: [true, 'Coupon discount is required'],
      min: [1, 'Discount must be at least 1%'],
      max: [100, 'Discount cannot exceed 100%']
    }
  },
  { timestamps: true }
);

const CouponModel = mongoose.model<ICoupon>('Coupon', couponSchema);

export default CouponModel;
