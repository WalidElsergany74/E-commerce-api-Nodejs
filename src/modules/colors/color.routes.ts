import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import * as colorController from './color.controller';
import validate from '../../shared/middlewares/validate.middleware';
import {
  createColorSchema,
  deleteColorSchema,
  getColorSchema,
  updateColorSchema
} from './color.validation';

const router = Router();

router
  .route('/')
  .get(colorController.getColors)
  .post(
    protect,
    allowedTo('admin', 'manager'),
    validate(createColorSchema),
    colorController.createColor
  );

router
  .route('/:id')
  .get(validate(getColorSchema), colorController.getSingleColor)
  .put(
    protect,
    allowedTo('admin', 'manager'),
    validate(updateColorSchema),
    colorController.updateColor
  )
  .delete(
    protect,
    allowedTo('admin', 'manager'),
    validate(deleteColorSchema),
    colorController.deleteColor
  );

export default router;
