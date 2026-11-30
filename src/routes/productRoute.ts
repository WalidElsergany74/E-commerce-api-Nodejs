import { Router } from 'express';
import * as productController from '../controllers/productController';
import validate from '../middlewares/validateMiddleware';
import {
  createProductSchema,
  deleteProductSchema,
  getProductSchema,
  updateProductSchema
} from '../validations/productValidation';

const router = Router();

router
  .route('/')
  .get(productController.getProducts)
  .post(
    productController.uploadProductImages,
    productController.resizeProductImages,
    validate(createProductSchema),
    productController.createProduct
  );

router
  .route('/:id')
  .get(validate(getProductSchema), productController.getSingleProduct)
  .put(
    productController.uploadProductImages,
    productController.resizeProductImages,
    validate(updateProductSchema),
    productController.updateProduct
  )
  .delete(validate(deleteProductSchema), productController.deleteProduct);

export default router;
