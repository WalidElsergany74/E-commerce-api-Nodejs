import { Router } from 'express';
import validate from '../../shared/middlewares/validate.middleware';
import { allowedTo, protect } from '../auth';
import * as wishlistController from './wishlist.controller';
import { toggleWishlistSchema } from './wishlist.validation';

const router = Router();

router.use(protect, allowedTo('user'));

router
  .route('/')
  .get(wishlistController.getWishlist)
  .delete(wishlistController.clearWishlist);

router.post(
  '/:productId',
  validate(toggleWishlistSchema),
  wishlistController.toggleWishlist
);

export default router;
