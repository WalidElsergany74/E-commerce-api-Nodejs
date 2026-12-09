import { z } from 'zod';
import {
  idParamSchema,
  localizedTextSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const brandBodySchema = z.object({
  name: localizedTextSchema('Brand name', 2, 50),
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
