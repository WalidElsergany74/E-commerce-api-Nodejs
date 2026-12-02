import { Router } from 'express';
import * as authController from '../controllers/authController';
import * as colorController from '../controllers/colorController';
import validate from '../middlewares/validateMiddleware';
import {
  createColorSchema,
  deleteColorSchema,
  getColorSchema,
  updateColorSchema
} from '../validations/colorValidation';

const router = Router();

router
  .route('/')
  .get(colorController.getColors)
  .post(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(createColorSchema),
    colorController.createColor
  );

router
  .route('/:id')
  .get(validate(getColorSchema), colorController.getSingleColor)
  .put(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(updateColorSchema),
    colorController.updateColor
  )
  .delete(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(deleteColorSchema),
    colorController.deleteColor
  );

export default router;
