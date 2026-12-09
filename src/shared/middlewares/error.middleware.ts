import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import AppError from '../utils/appError';

const handleCastErrorDB = (err: any, res: Response) =>
  new AppError(
    res.__('INVALID_CAST', {
      path: String(err.path ?? ''),
      value: String(err.value ?? '')
    }),
    400
  );

const handleDuplicateFieldsDB = (err: any, res: Response) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  const value = err.keyValue ? String(err.keyValue[field]) : '';
  return new AppError(res.__('DUPLICATE_FIELD', { field, value }), 400);
};

const sendErrorDev = (error: any, res: Response) => {
  res.status(error.statusCode).json({
    status: error.status,
    error,
    message: error.message,
    stack: error.stack
  });
};

const sendErrorProduction = (error: any, res: Response) => {
  res.status(error.statusCode).json({
    status: error.status,
    message: error.message
  });
};

const globalError = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // 1) Zod validation errors -> 422
  if (err instanceof ZodError) {
    res.status(422).json({
      status: 'fail',
      message: res.__('VALIDATION_FAILED'),
      errors: err.issues.map((issue) => ({
        path: issue.path.slice(1).join('.') || issue.path.join('.'),
        message: issue.message
      }))
    });
    return;
  }

  let error = err;

  // 2) MongoDB, JWT & payload size errors
  if (error.name === 'CastError') error = handleCastErrorDB(error, res);
  if (error.code === 11000) error = handleDuplicateFieldsDB(error, res);
  if (error.name === 'JsonWebTokenError') {
    error = new AppError(res.__('INVALID_TOKEN'), 401);
  }
  if (error.name === 'TokenExpiredError') {
    error = new AppError(res.__('EXPIRED_TOKEN'), 401);
  }
  if (error.type === 'entity.too.large') {
    error = new AppError(res.__('PAYLOAD_TOO_LARGE'), 413);
  }
  if (error.code === 'LIMIT_FILE_SIZE') {
    error = new AppError(res.__('FILE_TOO_LARGE'), 413);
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
