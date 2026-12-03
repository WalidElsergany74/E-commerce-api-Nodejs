import express, {
  type NextFunction,
  type Request,
  type Response
} from 'express';
import path from 'path';
import morgan from 'morgan';
import mountRoutes from './routes';
import AppError from './shared/utils/appError';
import globalError from './shared/middlewares/error.middleware';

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
mountRoutes(app);

// Unknown Routes -> 404
app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(`Can't find this URL: ${req.originalUrl}`, 404));
});

// Global Error Handling Middleware
app.use(globalError);

export default app;
