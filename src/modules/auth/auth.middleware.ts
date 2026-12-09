import { type NextFunction, type Request, type Response } from 'express';
import jwt from 'jsonwebtoken';
import UserModel, { type IUser } from '../users/user.model';
import AppError from '../../shared/utils/appError';

// @desc   Protect route (verify JWT, active user, logoutAt & changePasswordAt)
export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return next(new AppError(res.__('NOT_LOGGED_IN'), 401));
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY as string);
  if (
    typeof decoded === 'string' ||
    typeof decoded.userId !== 'string' ||
    typeof decoded.iat !== 'number'
  ) {
    return next(new AppError(res.__('INVALID_TOKEN'), 401));
  }

  const currentUser = await UserModel.findById(decoded.userId);
  if (!currentUser) {
    return next(new AppError(res.__('TOKEN_USER_MISSING'), 401));
  }
  if (!currentUser.active) {
    return next(new AppError(res.__('ACCOUNT_DEACTIVATED'), 401));
  }

  if (currentUser.logoutAt) {
    const logoutTimestamp = Math.floor(currentUser.logoutAt.getTime() / 1000);
    if (logoutTimestamp > decoded.iat) {
      return next(new AppError(res.__('LOGGED_OUT_AGAIN'), 401));
    }
  }

  if (currentUser.changePasswordAt) {
    const convertDate = Math.floor(
      currentUser.changePasswordAt.getTime() / 1000
    );
    if (convertDate > decoded.iat) {
      return next(new AppError(res.__('PASSWORD_RECENTLY_CHANGED'), 401));
    }
  }

  req.user = currentUser;
  next();
};

// @desc   Restrict route to specific roles
export const allowedTo = (...roles: IUser['role'][]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError(res.__('FORBIDDEN'), 403));
    }
    next();
  };
};
