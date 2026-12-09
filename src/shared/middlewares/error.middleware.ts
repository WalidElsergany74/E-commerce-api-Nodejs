import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import AppError from '../utils/appError';

const handleCastErrorDB = (err: any) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateFieldsDB = (err: any) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  const value = err.keyValue ? err.keyValue[field] : '';
  return new AppError(
    `Duplicate value for ${field}: "${value}". Please use another value.`,
    400
  );
};
// Handle send errors in development
const sendErrorDev = (error: any, res: Response) => {
  res.status(error.statusCode).json({
    status: error.status,
    error,
    message: error.message,
    stack: error.stack
  });
};
// Handle send errors in production
const sendErrorProduction = (error: any, res: Response) => {
  res.status(error.statusCode).json({
    status: error.status,
    message: error.message
  });
};

// Handle Error signature of jwt
const handleJwtValidSignature = () =>
  new AppError('Invalid token. Please log in again!', 401);

// Handle expired jwt
const handleJwtExpired = () =>
  new AppError('Your token has expired. Please log in again!', 401);

const globalError = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // 1) أخطاء Zod -> 422
  if (err instanceof ZodError) {
    res.status(422).json({
      status: 'fail',
      message: 'Validation failed',
      errors: err.issues.map((issue) => ({
        path: issue.path.slice(1).join('.') || issue.path.join('.'),
        message: issue.message
      }))
    });
    return;
  }

  let error = err;

  // 2) أخطاء MongoDB (CastError & Duplicate 11000) -> 400
  if (error.name === 'CastError') error = handleCastErrorDB(error);
  if (error.code === 11000) error = handleDuplicateFieldsDB(error);
  if (error.name === 'JsonWebTokenError') error = handleJwtValidSignature();
  if (error.name === 'TokenExpiredError') error = handleJwtExpired();
  if (error.type === 'entity.too.large') {
    error = new AppError('Request payload is too large (max 50kb)', 413);
  }
  if (error.code === 'LIMIT_FILE_SIZE') {
    error = new AppError('File is too large (max 5MB per image)', 413);
  }

  error.statusCode = error.statusCode || 500;
  error.status = error.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, res);
  } else {
    sendErrorProduction(error, res);
  }
};

export default globalError;
