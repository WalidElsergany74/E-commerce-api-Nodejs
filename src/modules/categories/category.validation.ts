import { z } from 'zod';
import {
  idParamSchema,
  localizedTextSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const categoryBodySchema = z.object({
  name: localizedTextSchema('Category name', 2, 50),
  image: z.string().trim().min(1, 'Category image cannot be empty').optional()
});

export const getCategorySchema = idParamSchema('category');

export const deleteCategorySchema = idParamSchema('category');

export const createCategorySchema = z.object({
  body: categoryBodySchema
});

export const updateCategorySchema = z.object({
  params: z.object({
    id: mongoIdSchema('category')
  }),
  body: categoryBodySchema
});
