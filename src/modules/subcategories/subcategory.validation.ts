import { z } from 'zod';
import CategoryModel from '../categories/category.model';
import {
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const subCategoryBodySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'SubCategory name is too short (min 2 characters)')
      .max(32, 'SubCategory name is too long (max 32 characters)'),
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
