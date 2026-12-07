import { Router } from 'express';
import validate from '../../shared/middlewares/validate.middleware';
import { allowedTo, protect } from '../auth';
import * as couponController from './coupon.controller';
import {
  createCouponSchema,
  deleteCouponSchema,
  getCouponSchema,
  updateCouponSchema
} from './coupon.validation';

const router = Router();

router.use(protect, allowedTo('admin', 'manager'));

router
  .route('/')
  .get(couponController.getCoupons)
  .post(validate(createCouponSchema), couponController.createCoupon);

router
  .route('/:id')
  .get(validate(getCouponSchema), couponController.getSingleCoupon)
  .put(validate(updateCouponSchema), couponController.updateCoupon)
  .delete(validate(deleteCouponSchema), couponController.deleteCoupon);

export default router;
