import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import * as productController from './product.controller';
import validate from '../../shared/middlewares/validate.middleware';
import {
  createProductSchema,
  deleteProductSchema,
  getProductSchema,
  updateProductSchema
} from './product.validation';
import { reviewRoutes } from '../reviews';

const router = Router();

router.use('/:productId/reviews', reviewRoutes);

router
  .route('/')
  .get(productController.getProducts)
  .post(
    protect,
    allowedTo('admin', 'manager'),
    productController.uploadProductImages,
    productController.resizeProductImages,
    validate(createProductSchema),
    productController.createProduct
  );

router
  .route('/:id')
  .get(validate(getProductSchema), productController.getSingleProduct)
  .put(
    protect,
    allowedTo('admin', 'manager'),
    productController.uploadProductImages,
    productController.resizeProductImages,
    validate(updateProductSchema),
    productController.updateProduct
  )
  .delete(
    protect,
    allowedTo('admin'),
    validate(deleteProductSchema),
    productController.deleteProduct
  );

export default router;
