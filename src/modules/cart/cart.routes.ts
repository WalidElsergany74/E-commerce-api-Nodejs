import { Router } from 'express';
import validate from '../../shared/middlewares/validate.middleware';
import { allowedTo, protect } from '../auth';
import * as CartController from './cart.controller';
import {
  addToCartSchema,
  applyCouponSchema,
  removeCartItemSchema,
  updateCartItemQuantitySchema
} from './cart.validation';

const router = Router();

router.use(protect, allowedTo('user'));

router
  .route('/')
  .get(CartController.getCartUser)
  .post(validate(addToCartSchema), CartController.addProductToCart)
  .delete(CartController.clearCart);

router.get('/count', CartController.getCartCount);

// Static route must come before /:cartItemId
router.put(
  '/apply-coupon',
  validate(applyCouponSchema),
  CartController.applyCouponCart
);

router
  .route('/:cartItemId')
  .put(validate(updateCartItemQuantitySchema), CartController.updateQuantity)
  .delete(validate(removeCartItemSchema), CartController.removeCartItem);

export default router;
