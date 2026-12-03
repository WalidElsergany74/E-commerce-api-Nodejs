import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import * as sizeController from './size.controller';
import {
  createSizeSchema,
  deleteSizeSchema,
  getSizeSchema,
  updateSizeSchema
} from './size.validation';
import validate from '../../shared/middlewares/validate.middleware';

const router = Router();

router
  .route('/')
  .get(sizeController.getSizes)
  .post(
    protect,
    allowedTo('admin', 'manager'),
    validate(createSizeSchema),
    sizeController.createSize
  );

router
  .route('/:id')
  .get(validate(getSizeSchema), sizeController.getSingleSize)
  .put(
    protect,
    allowedTo('admin', 'manager'),
    validate(updateSizeSchema),
    sizeController.updateSize
  )
  .delete(
    protect,
    allowedTo('admin', 'manager'),
    validate(deleteSizeSchema),
    sizeController.deleteSize
  );

export default router;
