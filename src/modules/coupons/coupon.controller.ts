import * as factory from '../../shared/utils/handlersFactory';
import CouponModel from './coupon.model';

// @desc   Get all coupons
// @route  GET /api/v1/coupons
// @access private (admin, manager)
export const getCoupons = factory.getAll(CouponModel, 'Coupons');

// @desc   Get single coupon
// @route  GET /api/v1/coupons/:id
// @access private (admin, manager)
export const getSingleCoupon = factory.getOne(CouponModel);

// @desc   Create coupon
// @route  POST /api/v1/coupons
// @access private (admin, manager)
export const createCoupon = factory.createOne(CouponModel);

// @desc   Update coupon
// @route  PUT /api/v1/coupons/:id
// @access private (admin, manager)
export const updateCoupon = factory.updateOne(CouponModel);

// @desc   Delete coupon
// @route  DELETE /api/v1/coupons/:id
// @access private (admin, manager)
export const deleteCoupon = factory.deleteOne(CouponModel);
