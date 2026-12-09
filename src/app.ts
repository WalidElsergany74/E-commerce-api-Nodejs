import 'dotenv/config';
import express, {
  type NextFunction,
  type Request,
  type Response
} from 'express';
import morgan from 'morgan';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import hpp from 'hpp';
import mongoSanitize from 'express-mongo-sanitize';
import dbConnection from './config/database';
import i18n from './config/i18n';
import mountRoutes from './routes';
import AppError from './shared/utils/appError';
import globalError from './shared/middlewares/error.middleware';
import { apiLimiter } from './shared/middlewares/rateLimit.middleware';
import {
  csrfProtection,
  getCsrfToken
} from './shared/middlewares/csrf.middleware';
import { xssSanitize } from './shared/middlewares/xss.middleware';
import { getUploadsRoot } from './shared/utils/uploads';
import { webhookCheckout } from './modules/orders';

const app = express();

// Trust Vercel / reverse proxy headers (ensures accurate req.protocol and req.ip)
app.set('trust proxy', 1);

// Parse nested query strings like ?price[gte]=100 in Express 5
app.set('query parser', 'extended');

// Enable other domains to access the API (with credentials support for CSRF cookies)
const corsOptions: cors.CorsOptions = {
  origin: true,
  credentials: true
};
app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

// Compress all responses
app.use(compression());

// Localization (reads Accept-Language header or ?lang=, defaults to 'ar')
app.use(i18n.init);

// Checkout Webhook (must be BEFORE express.json() so Stripe receives the raw body)
app.post(
  '/webhook',
  express.raw({ type: 'application/json' }),
  webhookCheckout
);

// Body parser with max payload size limit (50kb) & cookie parser
app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());
app.use(express.static(getUploadsRoot()));

// Materialize Express 5 req.query getter so security middlewares can sanitize & mutate it
app.use((req: Request, _res: Response, next: NextFunction) => {
  Object.defineProperty(req, 'query', {
    value: { ...req.query },
    writable: true,
    enumerable: true,
    configurable: true
  });
  next();
});

// Data sanitization against NoSQL query injection ($ and . operators)
app.use(mongoSanitize());

// Data sanitization against XSS (Cross-Site Scripting)
app.use(xssSanitize);

// Prevent HTTP Parameter Pollution
app.use(
  hpp({
    whitelist: [
      'price',
      'sold',
      'stock',
      'ratingsAvg',
      'ratingCount',
      'colors',
      'sizes',
      'subcategory'
    ]
  })
);

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Health check route
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: res.__('API_RUNNING')
  });
});

// Limit repeated requests to public API routes
app.use('/api', apiLimiter);

// Issue Anti-CSRF token (safe GET endpoint) & protect state-changing API requests (POST, PUT, PATCH, DELETE)
app.get('/api/v1/csrf-token', getCsrfToken);
app.use('/api', csrfProtection);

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
app.use((req: Request, res: Response, next: NextFunction) => {
  next(new AppError(res.__('ROUTE_NOT_FOUND', { url: req.originalUrl }), 404));
});

// Global Error Handling Middleware
app.use(globalError);

export default app;
