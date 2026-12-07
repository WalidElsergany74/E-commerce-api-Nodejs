import { z } from 'zod';
import { mongoIdSchema } from '../../shared/validations/common.schema';

const cartItemIdParamSchema = z.object({
  cartItemId: mongoIdSchema('cart item')
});

const quantitySchema = z
  .number()
  .int('Quantity must be an integer')
  .min(1, 'Quantity must be at least 1');

export const addToCartSchema = z.object({
  body: z.object({
    product: mongoIdSchema('product'),
    color: z
      .string()
      .trim()
      .min(1, 'Color cannot be empty')
      .max(50, 'Color is too long')
      .optional(),
    size: z
      .string()
      .trim()
      .min(1, 'Size cannot be empty')
      .max(20, 'Size is too long')
      .optional(),
    quantity: quantitySchema.default(1)
  })
});

export const updateCartItemQuantitySchema = z.object({
  params: cartItemIdParamSchema,
  body: z.object({
    quantity: quantitySchema
  })
});

export const removeCartItemSchema = z.object({
  params: cartItemIdParamSchema
});

export const applyCouponSchema = z.object({
  body: z.object({
    coupon: z
      .string()
      .trim()
      .toUpperCase()
      .min(2, 'Coupon code must be at least 2 characters')
      .max(30, 'Coupon code must be 30 characters or less')
  })
});
