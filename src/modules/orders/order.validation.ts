import { z } from 'zod';
import {
  idParamSchema,
  phoneSchema
} from '../../shared/validations/common.schema';

const shippingAddressSchema = z.object({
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
});

export const createOrderSchema = z.object({
  body: z.object({
    shippingAddress: shippingAddressSchema
  })
});

export const getOrderSchema = idParamSchema('order');
