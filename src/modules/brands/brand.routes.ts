import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import * as brandController from './brand.controller';
import validate from '../../shared/middlewares/validate.middleware';
import {
  createBrandSchema,
  deleteBrandSchema,
  getBrandSchema,
  updateBrandSchema
} from './brand.validation';

const router = Router();

router
  .route('/')
  .get(brandController.getBrands)
  .post(
    protect,
    allowedTo('admin', 'manager'),
    brandController.uploadBrandImage,
    brandController.resizeImage,
    validate(createBrandSchema),
    brandController.createBrand
  );

router
  .route('/:id')
  .get(validate(getBrandSchema), brandController.getSingleBrand)
  .put(
    protect,
    allowedTo('admin', 'manager'),
    brandController.uploadBrandImage,
    brandController.resizeImage,
    validate(updateBrandSchema),
    brandController.updateBrand
  )
  .delete(
    protect,
    allowedTo('admin', 'manager'),
    validate(deleteBrandSchema),
    brandController.deleteBrand
  );

export default router;
