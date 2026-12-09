import { z } from 'zod';
import {
  hexColorSchema,
  idParamSchema,
  localizedTextSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

const colorBodySchema = z.object({
  name: localizedTextSchema('Color name', 2, 50),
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
