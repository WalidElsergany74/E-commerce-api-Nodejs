import express, {
  type NextFunction,
  type Request,
  type Response
} from 'express';
import morgan from 'morgan';
import categoryRoute from './routes/categoryRoute';
import subcategoryRoute from './routes/subCategoryRoutes';
import brandRoute from './routes/brandRoute';
import colorRoute from './routes/colorRoute';
import productRoute from './routes/productRoute';
import sizeRoute from './routes/sizeRoute';
import userRoute from './routes/userRoute';
import authRoutes from './routes/authRoutes';
import AppError from './utils/appError';
import globalError from './middlewares/globalError';
import path from 'path';
const app = express();

// Parse nested query strings like ?price[gte]=100 in Express 5
app.set('query parser', 'extended');

// CORS middleware for frontend clients
app.use((req: Request, res: Response, next: NextFunction) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Methods',
    'GET, POST, PUT, PATCH, DELETE, OPTIONS'
  );
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

// Body parser
app.use(express.json());
app.use(express.static(path.join(__dirname, 'uploads')));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Mount Routes
app.use('/api/v1/categories', categoryRoute);
app.use('/api/v1/subcategories', subcategoryRoute);
app.use('/api/v1/brands', brandRoute);
app.use('/api/v1/colors', colorRoute);
app.use('/api/v1/sizes', sizeRoute);
app.use('/api/v1/products', productRoute);
app.use('/api/v1/users', userRoute);
app.use('/api/v1/auth', authRoutes);

// Unknown Routes -> 404
app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(`Can't find this URL: ${req.originalUrl}`, 404));
});

// Global Error Handling Middleware
app.use(globalError);

export default app;
