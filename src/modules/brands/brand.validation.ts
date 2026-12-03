import { z } from 'zod';
import {
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const brandBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Brand name is too short (min 3 characters)')
    .max(32, 'Brand name is too long (max 32 characters)'),
  image: z.string().trim().min(1, 'Brand image cannot be empty').optional()
});

export const getBrandSchema = idParamSchema('brand');

export const deleteBrandSchema = idParamSchema('brand');

export const createBrandSchema = z.object({
  body: brandBodySchema
});

export const updateBrandSchema = z.object({
  params: z.object({
    id: mongoIdSchema('brand')
  }),
  body: brandBodySchema
});
