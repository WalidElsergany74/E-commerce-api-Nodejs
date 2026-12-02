import { Router } from 'express';
import * as authController from '../controllers/authController';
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
  .post(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(createSizeSchema),
    sizeController.createSize
  );

router
  .route('/:id')
  .get(validate(getSizeSchema), sizeController.getSingleSize)
  .put(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(updateSizeSchema),
    sizeController.updateSize
  )
  .delete(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(deleteSizeSchema),
    sizeController.deleteSize
  );

export default router;
