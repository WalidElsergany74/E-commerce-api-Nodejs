import express, {
  type NextFunction,
  type Request,
  type Response
} from 'express';
import path from 'path';
import morgan from 'morgan';
import cors from 'cors';
import compression from 'compression';
import mountRoutes from './routes';
import AppError from './shared/utils/appError';
import globalError from './shared/middlewares/error.middleware';

const app = express();

// Parse nested query strings like ?price[gte]=100 in Express 5
app.set('query parser', 'extended');

// Enable other domains to access the API
app.use(cors());
app.options(/.*/, cors());

// Compress all responses
app.use(compression());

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
