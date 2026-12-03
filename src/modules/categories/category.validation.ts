import { z } from 'zod';
import {
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const categoryBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Category name is too short (min 3 characters)')
    .max(32, 'Category name is too long (max 32 characters)'),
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
