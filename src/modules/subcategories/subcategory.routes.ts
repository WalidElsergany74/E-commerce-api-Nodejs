import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import * as subCategoryController from './subcategory.controller';
import validate from '../../shared/middlewares/validate.middleware';
import {
  createSubCategorySchema,
  deleteSubCategorySchema,
  getSubCategorySchema,
  updateSubCategorySchema
} from './subcategory.validation';

const router = Router({ mergeParams: true });

router
  .route('/')
  .get(
    subCategoryController.subCategoryFilterObj,
    subCategoryController.getSubCategories
  )
  .post(
    protect,
    allowedTo('admin', 'manager'),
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
    protect,
    allowedTo('admin', 'manager'),
    subCategoryController.setBodyCategoryToReqBody,
    validate(updateSubCategorySchema),
    subCategoryController.updateSubCategory
  )
  .delete(
    protect,
    allowedTo('admin', 'manager'),
    validate(deleteSubCategorySchema),
    subCategoryController.deleteSubCategory
  );

export default router;
