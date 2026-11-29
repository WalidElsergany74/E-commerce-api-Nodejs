import { Router } from 'express';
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
    subCategoryController.setBodyCategoryToReqBody,
    validate(updateSubCategorySchema),
    subCategoryController.updateSubCategory
  )
  .delete(
    validate(deleteSubCategorySchema),
    subCategoryController.deleteSubCategory
  );

export default router;
