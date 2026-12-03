import { z } from 'zod';
import {
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const sizeBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Size name is required')
    .max(15, 'Size name is too long (max 15 characters)')
});

export const getSizeSchema = idParamSchema('size');

export const deleteSizeSchema = idParamSchema('size');

export const createSizeSchema = z.object({
  body: sizeBodySchema
});

export const updateSizeSchema = z.object({
  params: z.object({
    id: mongoIdSchema('size')
  }),
  body: sizeBodySchema
});
