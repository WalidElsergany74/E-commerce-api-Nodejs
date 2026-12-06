import { type Application } from 'express';
import { authRoutes } from '../modules/auth';
import { brandRoutes } from '../modules/brands';
import { categoryRoutes } from '../modules/categories';
import { colorRoutes } from '../modules/colors';
import { productRoutes } from '../modules/products';
import { reviewRoutes } from '../modules/reviews';
import { sizeRoutes } from '../modules/sizes';
import { subCategoryRoutes } from '../modules/subcategories';
import { userRoutes } from '../modules/users';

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
};

export default mountRoutes;
