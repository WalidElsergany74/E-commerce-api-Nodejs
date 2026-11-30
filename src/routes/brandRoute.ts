import { Router } from 'express';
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
    brandController.uploadBrandImage,
    brandController.resizeImage,
    validate(createBrandSchema),
    brandController.createBrand
  );

router
  .route('/:id')
  .get(validate(getBrandSchema), brandController.getSingleBrand)
  .put(
    brandController.uploadBrandImage,
    brandController.resizeImage,
    validate(updateBrandSchema),
    brandController.updateBrand
  )
  .delete(validate(deleteBrandSchema), brandController.deleteBrand);

export default router;
