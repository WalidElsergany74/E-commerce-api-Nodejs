import { Router } from 'express';
import * as categoryController from './category.controller';
import validate from '../../shared/middlewares/validate.middleware';
import {
  createCategorySchema,
  deleteCategorySchema,
  getCategorySchema,
  updateCategorySchema
} from './category.validation';
import { subCategoryRoutes } from '../subcategories';
import { allowedTo, protect } from '../auth';

const router = Router();

router
  .route('/')
  .get(categoryController.getCategories)
  .post(
    protect,
    allowedTo('admin', 'manager'),
    categoryController.uploadCategoryImage,
    categoryController.resizeImage,
    validate(createCategorySchema),
    categoryController.createCategory
  );

router.use('/:categoryId/subcategories', subCategoryRoutes);

router
  .route('/:id')
  .get(validate(getCategorySchema), categoryController.getSingleCategory)
  .put(
    protect,
    allowedTo('admin', 'manager'),
    categoryController.uploadCategoryImage,
    categoryController.resizeImage,
    validate(updateCategorySchema),
    categoryController.updateCategory
  )
  .delete(
    protect,
    allowedTo('admin', 'manager'),
    validate(deleteCategorySchema),
    categoryController.deleteCategory
  );

export default router;
