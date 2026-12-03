import { z } from 'zod';
import {
  hexColorSchema,
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const colorBodySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Color name is too short (min 2 characters)')
    .max(32, 'Color name is too long (max 32 characters)'),
  hexCode: hexColorSchema
});

export const getColorSchema = idParamSchema('color');

export const deleteColorSchema = idParamSchema('color');

export const createColorSchema = z.object({
  body: colorBodySchema
});

export const updateColorSchema = z.object({
  params: z.object({
    id: mongoIdSchema('color')
  }),
  body: colorBodySchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field (name or hexCode) must be provided'
    })
});
