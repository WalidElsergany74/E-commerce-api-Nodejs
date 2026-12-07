import { type Application } from 'express';
import { addressRoutes } from '../modules/addresses';
import { authRoutes } from '../modules/auth';
import { brandRoutes } from '../modules/brands';
import { cartRoutes } from '../modules/cart';
import { categoryRoutes } from '../modules/categories';
import { colorRoutes } from '../modules/colors';
import { couponRoutes } from '../modules/coupons';
import { orderRoutes } from '../modules/orders';
import { productRoutes } from '../modules/products';
import { reviewRoutes } from '../modules/reviews';
import { sizeRoutes } from '../modules/sizes';
import { subCategoryRoutes } from '../modules/subcategories';
import { userRoutes } from '../modules/users';
import { wishlistRoutes } from '../modules/wishlist';

const mountRoutes = (app: Application): void => {
  app.use('/api/v1/categories', categoryRoutes);
  app.use('/api/v1/subcategories', subCategoryRoutes);
  app.use('/api/v1/brands', brandRoutes);
  app.use('/api/v1/colors', colorRoutes);
  app.use('/api/v1/sizes', sizeRoutes);
  app.use('/api/v1/products', productRoutes);
  app.use('/api/v1/users', userRoutes);
  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/reviews', reviewRoutes);
  app.use('/api/v1/wishlist', wishlistRoutes);
  app.use('/api/v1/addresses', addressRoutes);
  app.use('/api/v1/coupons', couponRoutes);
  app.use('/api/v1/cart', cartRoutes);
  app.use('/api/v1/orders', orderRoutes);
};

export default mountRoutes;
