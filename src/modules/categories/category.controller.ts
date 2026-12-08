import CategoryModel from './category.model';
import * as factory from '../../shared/utils/handlersFactory';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { NextFunction, Request, Response } from 'express';
import { uploadSingleImage } from '../../shared/middlewares/upload.middleware';
import { getUploadPath } from '../../shared/utils/uploads';

//  Upload and Store image
export const uploadCategoryImage = uploadSingleImage('image');
// proccessing Image
export const resizeImage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const filename = `category-${randomUUID()}-${Date.now()}.jpeg`;
  if (!req.file) return next();
  await sharp(req.file.buffer)
    .resize(600, 600)
    .toFormat('jpeg')
    .jpeg({ quality: 95 })
    .toFile(getUploadPath('categories', filename));
  // Save image into db
  req.body.image = filename;
  next();
};

// @desc   Get all categories
// @route  GET /api/v1/categories
// @access public
export const getCategories = factory.getAll(CategoryModel, 'Categories');

// @desc   Get single category
// @route  GET /api/v1/categories/:id
// @access public
export const getSingleCategory = factory.getOne(CategoryModel);

// @desc   Create category
// @route  POST /api/v1/categories
// @access private
export const createCategory = factory.createOne(CategoryModel);

// @desc   Update category
// @route  PUT /api/v1/categories/:id
// @access private
export const updateCategory = factory.updateOne(CategoryModel);

// @desc   Delete category
// @route  DELETE /api/v1/categories/:id
// @access private
export const deleteCategory = factory.deleteOne(CategoryModel);
