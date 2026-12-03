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
  // 1. check if token exists
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    return next(
      new AppError(
        'You are not login, please login to get access this route',
        401
      )
    );
  }
  // 2. Verify token (no change happens, expired token)
  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY as string);
  if (
    typeof decoded === 'string' ||
    typeof decoded.userId !== 'string' ||
    typeof decoded.iat !== 'number'
  ) {
    return next(new AppError('Invalid token', 401));
  }
  // 3. check if user exists
  const currentUser = await UserModel.findById(decoded.userId);
  if (!currentUser) {
    return next(
      new AppError(
        'The user belonging to this token does no longer exist.',
        401
      )
    );
  }
  if (!currentUser.active) {
    return next(
      new AppError('Your account is deactivated. Please contact support.', 401)
    );
  }
  // 4. check if user logged out after token created
  if (currentUser.logoutAt) {
    const logoutTimestamp = Math.floor(currentUser.logoutAt.getTime() / 1000);
    if (logoutTimestamp > decoded.iat) {
      return next(new AppError('You are logged out. Please login again.', 401));
    }
  }
  // 5. check if user changed password after token created
  if (currentUser.changePasswordAt) {
    const convertDate = Math.floor(
      currentUser.changePasswordAt.getTime() / 1000
    );
    if (convertDate > decoded.iat) {
      return next(
        new AppError('User recently changed password! Please login again.', 401)
      );
    }
  }
  req.user = currentUser;
  next();
};

// @desc   Restrict route to specific roles
export const allowedTo = (...roles: IUser['role'][]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError('You are not allowed to access this route', 403)
      );
    }
    next();
  };
};
