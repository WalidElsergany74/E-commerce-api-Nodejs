import ProductModel from './product.model';
import { NextFunction, Request, Response } from 'express';
import sharp from 'sharp';
import { randomUUID } from 'crypto';
import { uploadMixOfImages } from '../../shared/middlewares/upload.middleware';
import { getUploadPath } from '../../shared/utils/uploads';
import * as factory from '../../shared/utils/handlersFactory';

export const uploadProductImages = uploadMixOfImages([
  {
    name: 'imageCover',
    maxCount: 1
  },
  {
    name: 'images',
    maxCount: 5
  }
]);

export const resizeProductImages = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.files) return next();

  const files = req.files as {
    imageCover?: Express.Multer.File[];
    images?: Express.Multer.File[];
  };

  // 1. processing image cover
  if (files.imageCover) {
    const imageCoverFilename = `product-${randomUUID()}-${Date.now()}-cover.jpeg`;
    await sharp(files.imageCover[0].buffer)
      .resize(2000, 1400)
      .toFormat('jpeg')
      .jpeg({ quality: 95 })
      .toFile(getUploadPath('products', imageCoverFilename));
    // Save image into db
    req.body.imageCover = imageCoverFilename;
  }

  // 2. processing images of products
  if (files.images) {
    req.body.images = [];
    await Promise.all(
      files.images.map(async (img, index) => {
        const imageName = `product-${randomUUID()}-${Date.now()}-${index + 1}.jpeg`;
        await sharp(img.buffer)
          .resize(2000, 1400)
          .toFormat('jpeg')
          .jpeg({ quality: 95 })
          .toFile(getUploadPath('products', imageName));
        // Save image into db
        req.body.images.push(imageName);
      })
    );
  }

  next();
};

const productPopulateOpt = [
  { path: 'category', select: 'name' },
  { path: 'colors', select: 'name hexCode' },
  { path: 'sizes', select: 'name' }
];

const singleProductPopulateOpt = [...productPopulateOpt, { path: 'reviews' }];

// @desc   Get all products
// @route  GET /api/v1/products
// @access public
export const getProducts = factory.getAll(
  ProductModel,
  'Products',
  productPopulateOpt
);

// @desc   Get single product
// @route  GET /api/v1/products/:id
// @access public
export const getSingleProduct = factory.getOne(
  ProductModel,
  singleProductPopulateOpt
);

// @desc   Create product
// @route  POST /api/v1/products
// @access private
export const createProduct = factory.createOne(ProductModel);

// @desc   Update product
// @route  PUT /api/v1/products/:id
// @access private
export const updateProduct = factory.updateOne(ProductModel);

// @desc   Delete product
// @route  DELETE /api/v1/products/:id
// @access private
export const deleteProduct = factory.deleteOne(ProductModel);
