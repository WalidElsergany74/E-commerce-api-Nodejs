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

const router = Router();

router
  .route('/')
  .get(categoryController.getCategories)
  .post(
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
    categoryController.uploadCategoryImage,
    categoryController.resizeImage,
    validate(updateCategorySchema),
    categoryController.updateCategory
  )
  .delete(validate(deleteCategorySchema), categoryController.deleteCategory);

export default router;
