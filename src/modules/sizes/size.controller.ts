import SizeModel from './size.model';
import * as factory from '../../shared/utils/handlersFactory';

// @desc   Get all sizes
// @route  GET /api/v1/sizes
// @access public
export const getSizes = factory.getAll(SizeModel, 'Sizes');

// @desc   Get single size
// @route  GET /api/v1/sizes/:id
// @access public
export const getSingleSize = factory.getOne(SizeModel);

// @desc   Create size
// @route  POST /api/v1/sizes
// @access private
export const createSize = factory.createOne(SizeModel);

// @desc   Update size
// @route  PUT /api/v1/sizes/:id
// @access private
export const updateSize = factory.updateOne(SizeModel);

// @desc   Delete size
// @route  DELETE /api/v1/sizes/:id
// @access private
export const deleteSize = factory.deleteOne(SizeModel);
