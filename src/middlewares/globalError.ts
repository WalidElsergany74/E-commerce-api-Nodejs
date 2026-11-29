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

const globalError = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // 1) أخطاء Zod -> 400
  if (err instanceof ZodError) {
    res.status(400).json({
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

  error.statusCode = error.statusCode || 500;
  error.status = error.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    res.status(error.statusCode).json({
      status: error.status,
      error,
      message: error.message,
      stack: error.stack
    });
  } else {
    res.status(error.statusCode).json({
      status: error.status,
      message: error.message
    });
  }
};

export default globalError;
