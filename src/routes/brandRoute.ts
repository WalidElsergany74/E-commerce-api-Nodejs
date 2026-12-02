import { Router } from 'express';
import * as authController from '../controllers/authController';
import * as brandController from '../controllers/brandController';
import validate from '../middlewares/validateMiddleware';
import {
  createBrandSchema,
  deleteBrandSchema,
  getBrandSchema,
  updateBrandSchema
} from '../validations/brandValidation';

const router = Router();

router
  .route('/')
  .get(brandController.getBrands)
  .post(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    brandController.uploadBrandImage,
    brandController.resizeImage,
    validate(createBrandSchema),
    brandController.createBrand
  );

router
  .route('/:id')
  .get(validate(getBrandSchema), brandController.getSingleBrand)
  .put(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    brandController.uploadBrandImage,
    brandController.resizeImage,
    validate(updateBrandSchema),
    brandController.updateBrand
  )
  .delete(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(deleteBrandSchema),
    brandController.deleteBrand
  );

export default router;
