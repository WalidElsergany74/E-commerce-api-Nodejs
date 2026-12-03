import ColorModel from './color.model';
import * as factory from '../../shared/utils/handlersFactory';

// @desc   Get all colors
// @route  GET /api/v1/colors
// @access public
export const getColors = factory.getAll(ColorModel, 'Colors');

// @desc   Get single color
// @route  GET /api/v1/colors/:id
// @access public
export const getSingleColor = factory.getOne(ColorModel);

// @desc   Create color
// @route  POST /api/v1/colors
// @access private
export const createColor = factory.createOne(ColorModel);

// @desc   Update color
// @route  PUT /api/v1/colors/:id
// @access private
export const updateColor = factory.updateOne(ColorModel);

// @desc   Delete color
// @route  DELETE /api/v1/colors/:id
// @access private
export const deleteColor = factory.deleteOne(ColorModel);
