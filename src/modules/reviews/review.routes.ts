import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import * as reviewController from './review.controller';
import validate from '../../shared/middlewares/validate.middleware';
import {
  createReviewSchema,
  deleteReviewSchema,
  getReviewSchema,
  updateReviewSchema
} from './review.validation';

const router = Router({ mergeParams: true });

router
  .route('/')
  .get(reviewController.reviewFilterObj, reviewController.getReviews)
  .post(
    protect,
    allowedTo('user', 'admin', 'manager'),
    reviewController.setBodyProductToReqBody,
    validate(createReviewSchema),
    reviewController.createReview
  );

router
  .route('/:id')
  .get(validate(getReviewSchema), reviewController.getSingleReview)
  .put(
    protect,
    allowedTo('admin', 'manager', 'user'),
    reviewController.setBodyProductToReqBody,
    validate(updateReviewSchema),
    reviewController.updateReview
  )
  .delete(
    protect,
    allowedTo('admin', 'manager', 'user'),
    validate(deleteReviewSchema),
    reviewController.deleteReview
  );

export default router;
