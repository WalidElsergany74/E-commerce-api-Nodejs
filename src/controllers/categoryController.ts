import CategoryModel from '../models/categoryModel';
import * as factory from './handlersFactory';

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
