import { Router } from 'express';
import * as authController from '../controllers/authController';
import * as subCategoryController from '../controllers/subCategoryController';
import validate from '../middlewares/validateMiddleware';
import {
  createSubCategorySchema,
  deleteSubCategorySchema,
  getSubCategorySchema,
  updateSubCategorySchema
} from '../validations/subCategoryValidation';

const router = Router({ mergeParams: true });

router
  .route('/')
  .get(
    subCategoryController.subCategoryFilterObj,
    subCategoryController.getSubCategories
  )
  .post(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    subCategoryController.setBodyCategoryToReqBody,
    validate(createSubCategorySchema),
    subCategoryController.createSubCategory
  );

router
  .route('/:id')
  .get(
    validate(getSubCategorySchema),
    subCategoryController.getSingleSubCategory
  )
  .put(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    subCategoryController.setBodyCategoryToReqBody,
    validate(updateSubCategorySchema),
    subCategoryController.updateSubCategory
  )
  .delete(
    authController.protect,
    authController.allowedTo('admin', 'manager'),
    validate(deleteSubCategorySchema),
    subCategoryController.deleteSubCategory
  );

export default router;
