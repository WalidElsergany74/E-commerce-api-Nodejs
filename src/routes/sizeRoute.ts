import { Router } from 'express';
import * as sizeController from '../controllers/sizeController';
import {
  createSizeSchema,
  deleteSizeSchema,
  getSizeSchema,
  updateSizeSchema
} from '../validations/sizeValidation';
import validate from '../middlewares/validateMiddleware';

const router = Router();

router
  .route('/')
  .get(sizeController.getSizes)
  .post(validate(createSizeSchema), sizeController.createSize);

router
  .route('/:id')
  .get(validate(getSizeSchema), sizeController.getSingleSize)
  .put(validate(updateSizeSchema), sizeController.updateSize)
  .delete(validate(deleteSizeSchema), sizeController.deleteSize);

export default router;
