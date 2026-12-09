import { z } from 'zod';
import CategoryModel from '../categories/category.model';
import {
  idParamSchema,
  localizedTextSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const subCategoryBodySchema = z
  .object({
    name: localizedTextSchema('SubCategory name', 2, 50),
    category: mongoIdSchema('category')
  })
  .superRefine(async (body, ctx) => {
    const categoryExists = await CategoryModel.exists({ _id: body.category });
    if (!categoryExists) {
      ctx.addIssue({
        code: 'custom',
        path: ['category'],
        message: `No category found for this id: ${body.category}`
      });
    }
  });

export const getSubCategorySchema = idParamSchema('SubCategory');

export const deleteSubCategorySchema = idParamSchema('SubCategory');

export const createSubCategorySchema = z.object({
  body: subCategoryBodySchema
});

export const updateSubCategorySchema = z.object({
  params: z.object({
    id: mongoIdSchema('SubCategory')
  }),
  body: subCategoryBodySchema
});
