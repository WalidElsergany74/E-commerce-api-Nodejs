import { z } from 'zod';
import {
  mongoIdSchema,
  phoneSchema
} from '../../shared/validations/common.schema';

export const addAddressSchema = z.object({
  body: z.object({
    alias: z
      .string()
      .trim()
      .min(2, 'Alias must be at least 2 characters')
      .max(50, 'Alias must be 50 characters or less'),
    details: z
      .string()
      .trim()
      .min(5, 'Address details must be at least 5 characters')
      .max(200, 'Address details must be 200 characters or less'),
    phone: phoneSchema,
    city: z
      .string()
      .trim()
      .min(2, 'City must be at least 2 characters')
      .max(50, 'City must be 50 characters or less'),
    postalCode: z
      .string()
      .trim()
      .min(3, 'Postal code must be at least 3 characters')
      .max(15, 'Postal code must be 15 characters or less')
      .optional()
  })
});

const addressIdSchema = z.object({
  params: z.object({
    addressId: mongoIdSchema('address')
  })
});

export const getAddressSchema = addressIdSchema;

export const removeAddressSchema = addressIdSchema;
