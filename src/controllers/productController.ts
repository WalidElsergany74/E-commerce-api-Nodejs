import ProductModel from '../models/productModel';
import * as factory from './handlersFactory';

const productPopulateOpt = [
  { path: 'category', select: 'name' },
  { path: 'colors', select: 'name hexCode' },
  { path: 'sizes', select: 'name' }
];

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
  productPopulateOpt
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
