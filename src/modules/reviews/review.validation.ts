import { z } from 'zod';
import {
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';
import AppError from '../../shared/utils/appError';
import ReviewModel from './review.model';

const reviewBodySchema = z.object({
  product: mongoIdSchema('product'),
  rating: z
    .number()
    .min(1, { message: 'Rating must be at least 1' })
    .max(5, { message: 'Rating cannot exceed 5' }),
  comment: z.string().trim().min(1, { message: 'Comment is required' })
});

// Ensure the review exists, belongs to the nested product (if provided), and belongs to the logged-in user
const checkReviewOwnership = async (
  reviewId: string,
  userId: string,
  productId?: string
) => {
  const review = await ReviewModel.findById(reviewId).select('user product');

  if (!review) {
    throw new AppError(`No review found for this id: ${reviewId}`, 404);
  }

  if (productId) {
    const reviewProductId = (
      review.populated('product') ?? review.product
    )?.toString();
    if (reviewProductId !== productId) {
      throw new AppError(
        `No review found for this id: ${reviewId} on product: ${productId}`,
        404
      );
    }
  }

  // Works whether `user` is auto-populated by the pre(/^find/) hook or a raw ObjectId
  const ownerId = (review.populated('user') ?? review.user)?.toString();

  if (ownerId !== userId) {
    throw new AppError('You are not allowed to perform this action', 403);
  }
};

export const getReviewSchema = idParamSchema('review');

export const createReviewSchema = z
  .object({
    userId: mongoIdSchema('user'),
    body: reviewBodySchema
  })
  .superRefine(async ({ userId, body }, ctx) => {
    // One review per user per product
    const alreadyReviewed = await ReviewModel.exists({
      user: userId,
      product: body.product
    });

    if (alreadyReviewed) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'product'],
        message: 'You have already reviewed this product'
      });
    }
  })
  // The review owner is always the logged-in user (cannot be spoofed via body)
  .transform(({ userId, body }) => ({
    body: { ...body, user: userId }
  }));

export const updateReviewSchema = z
  .object({
    userId: mongoIdSchema('user'),
    params: z.object({
      id: mongoIdSchema('review'),
      productId: mongoIdSchema('product').optional()
    }),
    body: reviewBodySchema
      .omit({ product: true })
      .partial()
      .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field must be provided for update'
      })
  })
  .superRefine(async ({ userId, params }) => {
    await checkReviewOwnership(params.id, userId, params.productId);
  });

export const deleteReviewSchema = z
  .object({
    userId: mongoIdSchema('user'),
    params: z.object({
      id: mongoIdSchema('review')
    })
  })
  .superRefine(async ({ userId, params }) => {
    await checkReviewOwnership(params.id, userId);
  });
