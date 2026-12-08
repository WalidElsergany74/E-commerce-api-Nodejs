import { NextFunction, Request, Response } from 'express';
import sharp from 'sharp';
import { randomUUID } from 'crypto';
import BrandModel from './brand.model';
import { uploadSingleImage } from '../../shared/middlewares/upload.middleware';
import { getUploadPath } from '../../shared/utils/uploads';
import * as factory from '../../shared/utils/handlersFactory';

// Upload and Store image
export const uploadBrandImage = uploadSingleImage('image');

// Processing Image
export const resizeImage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const filename = `brand-${randomUUID()}-${Date.now()}.jpeg`;
  if (!req.file) return next();
  await sharp(req.file.buffer)
    .resize(600, 600)
    .toFormat('jpeg')
    .jpeg({ quality: 95 })
    .toFile(getUploadPath('brands', filename));
  // Save image into db
  req.body.image = filename;
  next();
};

// @desc   Get all brands
// @route  GET /api/v1/brands
// @access public
export const getBrands = factory.getAll(BrandModel, 'Brands');

// @desc   Get single brand
// @route  GET /api/v1/brands/:id
// @access public
export const getSingleBrand = factory.getOne(BrandModel);

// @desc   Create brand
// @route  POST /api/v1/brands
// @access private
export const createBrand = factory.createOne(BrandModel);

// @desc   Update brand
// @route  PUT /api/v1/brands/:id
// @access private
export const updateBrand = factory.updateOne(BrandModel);

// @desc   Delete brand
// @route  DELETE /api/v1/brands/:id
// @access private
export const deleteBrand = factory.deleteOne(BrandModel);
