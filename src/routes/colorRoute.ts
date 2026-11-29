import { Router } from 'express';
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
  .post(validate(createColorSchema), colorController.createColor);

router
  .route('/:id')
  .get(validate(getColorSchema), colorController.getSingleColor)
  .put(validate(updateColorSchema), colorController.updateColor)
  .delete(validate(deleteColorSchema), colorController.deleteColor);

export default router;
