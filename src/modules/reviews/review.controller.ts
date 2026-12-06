import { NextFunction, Request, Response } from 'express';
import * as factory from '../../shared/utils/handlersFactory';
import ReviewModel from './review.model';

// @desc   Set productId from nested route params to req.body
// @route  POST /api/v1/products/:productId/reviews
// @access private
export const setBodyProductToReqBody = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  req.body = req.body || {};
  if (req.params.productId) {
    req.body.product = req.params.productId;
  }
  next();
};

// @desc   Build filter object for nested productId route
export const reviewFilterObj = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.locals.filterObject = req.params.productId
    ? { product: req.params.productId }
    : {};
  next();
};

// @desc   Get all reviews
// @route  GET /api/v1/reviews
// @route  GET /api/v1/products/:productId/reviews
// @access public
export const getReviews = factory.getAll(ReviewModel, 'Reviews');

// @desc   Get single review
// @route  GET /api/v1/reviews/:id
// @access public
export const getSingleReview = factory.getOne(ReviewModel);

// @desc   Create review
// @route  POST /api/v1/reviews
// @route  POST /api/v1/products/:productId/reviews
// @access private
export const createReview = factory.createOne(ReviewModel);

// @desc   Update review
// @route  PUT /api/v1/reviews/:id
// @access private
export const updateReview = factory.updateOne(ReviewModel);

// @desc   Delete review
// @route  DELETE /api/v1/reviews/:id
// @access private
export const deleteReview = factory.deleteOne(ReviewModel);
