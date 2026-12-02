import { Router } from 'express';
import * as categoryController from '../controllers/categoryController';
import validate from '../middlewares/validateMiddleware';
import {
  createCategorySchema,
  deleteCategorySchema,
  getCategorySchema,
  updateCategorySchema
} from '../validations/categoryValidation';
import subCategoryRouter from './subCategoryRoutes';
import * as authController from '../controllers/authController';

const router = Router();

router
  .route('/')
  .get(categoryController.getCategories)
  .post(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    categoryController.uploadCategoryImage,
    categoryController.resizeImage,
    validate(createCategorySchema),
    categoryController.createCategory
  );

router.use('/:categoryId/subcategories', subCategoryRouter);

router
  .route('/:id')
  .get(validate(getCategorySchema), categoryController.getSingleCategory)
  .put(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    categoryController.uploadCategoryImage,
    categoryController.resizeImage,
    validate(updateCategorySchema),
    categoryController.updateCategory
  )
  .delete(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(deleteCategorySchema),
    categoryController.deleteCategory
  );

export default router;
