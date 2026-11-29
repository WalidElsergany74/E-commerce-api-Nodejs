import BrandModel from '../models/brandModel';
import * as factory from './handlersFactory';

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
