import { z } from 'zod';
import {
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';
import CouponModel from './coupon.model';

const couponBodySchema = z.object({
  name: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, 'Coupon name must be at least 2 characters')
    .max(30, 'Coupon name must be 30 characters or less'),
  expire: z.coerce
    .date({ error: 'Invalid expire date format' })
    .refine((date) => date > new Date(), {
      message: 'Expire date must be in the future'
    }),
  discount: z
    .number()
    .min(1, 'Discount must be at least 1%')
    .max(100, 'Discount cannot exceed 100%')
});

const checkUniqueCouponName = async (
  name: string,
  ctx: z.RefinementCtx,
  excludeCouponId?: string
) => {
  const filter = excludeCouponId
    ? { name, _id: { $ne: excludeCouponId } }
    : { name };

  const exists = await CouponModel.exists(filter);
  if (exists) {
    ctx.addIssue({
      code: 'custom',
      path: ['body', 'name'],
      message: 'Coupon name already exists'
    });
  }
};

export const getCouponSchema = idParamSchema('coupon');

export const deleteCouponSchema = idParamSchema('coupon');

export const createCouponSchema = z
  .object({
    body: couponBodySchema
  })
  .superRefine(async ({ body }, ctx) => {
    await checkUniqueCouponName(body.name, ctx);
  });

export const updateCouponSchema = z
  .object({
    params: z.object({
      id: mongoIdSchema('coupon')
    }),
    body: couponBodySchema
      .partial()
      .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field must be provided for update'
      })
  })
  .superRefine(async ({ params, body }, ctx) => {
    if (body.name) {
      await checkUniqueCouponName(body.name, ctx, params.id);
    }
  });
