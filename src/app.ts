import 'dotenv/config';
import express, {
  type NextFunction,
  type Request,
  type Response
} from 'express';
import morgan from 'morgan';
import cors from 'cors';
import compression from 'compression';
import dbConnection from './config/database';
import mountRoutes from './routes';
import AppError from './shared/utils/appError';
import globalError from './shared/middlewares/error.middleware';
import { getUploadsRoot } from './shared/utils/uploads';
import { webhookCheckout } from './modules/orders';

const app = express();

// Trust Vercel / reverse proxy headers (ensures accurate req.protocol and req.ip)
app.set('trust proxy', 1);

// Parse nested query strings like ?price[gte]=100 in Express 5
app.set('query parser', 'extended');

// Enable other domains to access the API
app.use(cors());
app.options(/.*/, cors());

// Compress all responses
app.use(compression());

// Checkout Webhook (must be BEFORE express.json() so Stripe receives the raw body)
app.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  webhookCheckout
);

// Body parser
app.use(express.json());
app.use(express.static(getUploadsRoot()));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check route
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'E-Commerce API is running'
  });
});

// Ensure database connection is ready before handling API requests (required on serverless)
app.use('/api', async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await dbConnection();
    next();
  } catch (err) {
    next(err);
  }
});

// Mount Routes
mountRoutes(app);

// Unknown Routes -> 404
app.use((req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(`Can't find this URL: ${req.originalUrl}`, 404));
});

// Global Error Handling Middleware
app.use(globalError);

export default app;
