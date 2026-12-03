import type { NextFunction, Request, Response } from 'express';
import SubCategoryModel from './subcategory.model';
import * as factory from '../../shared/utils/handlersFactory';

const categoryPopulateOpt = { path: 'category', select: 'name' };

// @desc   Set categoryId from nested route params to req.body
// @route  POST /api/v1/categories/:categoryId/subcategories
// @access private
export const setBodyCategoryToReqBody = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  req.body = req.body || {};
  if (!req.body.category && req.params.categoryId) {
    req.body.category = req.params.categoryId;
  }
  next();
};

// @desc   Build filter object for nested categoryId route
export const subCategoryFilterObj = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.locals.filterObject = req.params.categoryId
    ? { category: req.params.categoryId }
    : {};
  next();
};

// @desc   Get all subcategories (or subcategories by categoryId)
// @route  GET /api/v1/subcategories
// @route  GET /api/v1/categories/:categoryId/subcategories
// @access public
export const getSubCategories = factory.getAll(
  SubCategoryModel,
  'SubCategories',
  categoryPopulateOpt
);

// @desc   Get single subcategory
// @route  GET /api/v1/subcategories/:id
// @access public
export const getSingleSubCategory = factory.getOne(
  SubCategoryModel,
  categoryPopulateOpt
);

// @desc   Create subcategory
// @route  POST /api/v1/subcategories
// @access private
export const createSubCategory = factory.createOne(SubCategoryModel);

// @desc   Update subcategory
// @route  PUT /api/v1/subcategories/:id
// @access private
export const updateSubCategory = factory.updateOne(SubCategoryModel);

// @desc   Delete subcategory
// @route  DELETE /api/v1/subcategories/:id
// @access private
export const deleteSubCategory = factory.deleteOne(SubCategoryModel);
