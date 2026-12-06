import mongoose, { type Document, type Query, Schema, Types } from 'mongoose';
import ProductModel from '../products/product.model';

export interface IReview extends Document {
  product: Types.ObjectId;
  user: Types.ObjectId;
  rating: number;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

export const ReviewSchema = new Schema<IReview>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Product reference is required']
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required']
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
    },
    comment: {
      type: String,
      required: [true, 'Comment is required']
    }
  },
  {
    timestamps: true
  }
);

// One review per user per product (DB-level guard against race conditions)
ReviewSchema.index({ user: 1, product: 1 }, { unique: true });

export const calcAverageRatings = async (
  productId: Types.ObjectId | string
): Promise<void> => {
  const productObjectId =
    typeof productId === 'string' ? new Types.ObjectId(productId) : productId;

  const result = await ReviewModel.aggregate<{
    _id: Types.ObjectId;
    totalRates: number;
    avgRating: number;
  }>([
    {
      $match: {
        product: productObjectId
      }
    },
    {
      $group: {
        _id: '$product',
        totalRates: { $sum: 1 },
        avgRating: { $avg: '$rating' }
      }
    }
  ]);

  if (result.length > 0) {
    await ProductModel.findByIdAndUpdate(productObjectId, {
      ratingsAvg: Math.round(result[0].avgRating * 10) / 10,
      ratingCount: result[0].totalRates
    });
  } else {
    await ProductModel.findByIdAndUpdate(productObjectId, {
      ratingsAvg: 0,
      ratingCount: 0
    });
  }
};

ReviewSchema.statics.calcAverageRatings = calcAverageRatings;

// Recalculate after create (model.create / doc.save)
ReviewSchema.post('save', async function () {
  await calcAverageRatings(this.product);
});

// Recalculate after update and delete (findByIdAndUpdate / findByIdAndDelete)
ReviewSchema.post(
  ['findOneAndUpdate', 'findOneAndDelete'],
  async function (doc) {
    if (doc && 'product' in doc) {
      await calcAverageRatings(doc.product);
    }
  }
);

ReviewSchema.pre<Query<unknown, unknown>>(/^find/, function () {
  this.populate({
    path: 'user',
    select: 'name profileImage'
  });
});

const ReviewModel = mongoose.model<IReview>('Review', ReviewSchema);

export default ReviewModel;
