import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import slugify from 'slugify';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import UserModel, { type IUser } from '../models/userModel';
import AppError from '../utils/appError';
import { sendEmail } from '../utils/sendEmail';
import createToken from '../utils/createToken';

// @desc   Get Signup
// @route  GET /api/v1/auth/signup
// @access public
export const signUp = async (req: Request, res: Response) => {
  // 1. Create User in db with payload data
  const newUser = await UserModel.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    phone: req.body.phone,
    profileImage: req.body.profileImage,
    slug: slugify(req.body.name, { lower: true })
  });
  // 2. make a new token with jwt
  const token = createToken(newUser._id);
  // 3. Send response with token
  res.status(201).json({
    data: newUser,
    token
  });
};

// @desc   Get Login
// @route  GET /api/v1/auth/login
// @access public
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 1. check if user exists & password is correct
  const user = await UserModel.findOne({ email: req.body.email }).select(
    '+password'
  );

  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return next(new AppError('Email or password is incorrect', 401));
  }

  // 2. block login if account is deactivated
  if (!user.active) {
    return next(
      new AppError('Your account is deactivated. Please contact support.', 403)
    );
  }

  // 3. create token
  const token = createToken(user._id);
  // 4. send token
  res.status(200).json({
    data: user,
    token
  });
};

// @desc   Logout logged-in user (user / manager / admin)
// @route  POST /api/v1/auth/logout
// @access private
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return next(new AppError('You are not logged in', 401));
  }
  await UserModel.findByIdAndUpdate(req.user._id, {
    logoutAt: new Date()
  });
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
};

// @desc   Protect token
// Protect token
export const protect = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 1. check if token exist , if exist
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
  // 3. check if user exits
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
  // 5. check if user change his password after token created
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

// @desc   Allowed to specific roles
// @access private
export const allowedTo = (...roles: IUser['role'][]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    //  1. check if user role is allowed to access this route
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError('You are not allowed to access this route', 403)
      );
    }
    next();
  };
};

// @desc forgot password
// POST /api/v1/forgotPassword
// access public
export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 1. Get user from db with email
  const user = await UserModel.findOne({ email: req.body.email });
  if (!user) {
    return next(
      new AppError(`User not found fo this email: ${req.body.email}`, 400)
    );
  }
  // 2. Generate 6-digit random code, hash it with Node crypto, and save to DB
  const resetCode = crypto.randomInt(100000, 1000000).toString();
  const hashedResetCode = crypto
    .createHash('sha256')
    .update(resetCode)
    .digest('hex');

  user.PasswordResetToken = hashedResetCode;
  user.PasswordResetTokenExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  user.PasswordResetTokenVerify = false;
  await user.save();

  // 3. Send the plain `resetCode` to user's email
  const message = `Hi ${user.name}, \n we received a request to reset password on E-shop Account. \n ${resetCode} \n Enter this code to complete the reset.
   \n`;
  try {
    await sendEmail({
      email: user.email,
      subject: 'Your password reset code (valid for 10 minutes)',
      message
    });
  } catch (error) {
    console.error('sendEmail error:', error);
    user.PasswordResetToken = undefined;
    user.PasswordResetTokenExpire = undefined;
    user.PasswordResetTokenVerify = undefined;
    await user.save();
    return next(
      new AppError(
        'There was an error sending the email. Try again later!',
        500
      )
    );
  }
  res.status(200).json({
    status: 'success',
    message: 'Reset code sent to your email'
  });
};

// @desc verify reset code
// POST /api/v1/verifyResetCode
// access public
export const verifyResetCode = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 1.Get user by reset code from db
  const hashedResetCode = crypto
    .createHash('sha256')
    .update(req.body.resetCode)
    .digest('hex');

  const user = await UserModel.findOne({
    PasswordResetToken: hashedResetCode,
    PasswordResetTokenExpire: { $gt: new Date() }
  });
  // 2. If user not found or reset code expired, return error
  if (!user) {
    return next(new AppError('Reset code is invalid or has expired', 400));
  }
  // 3. If user found, mark verified and clear token so code cannot be reused
  user.PasswordResetToken = undefined;
  user.PasswordResetTokenVerify = true;
  await user.save();
  res.status(200).json({
    status: 'success',
    message: 'Reset code verified successfully'
  });
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // 1. Get user by email from db (include hidden PasswordResetTokenVerify)
  const user = await UserModel.findOne({ email: req.body.email }).select(
    '+PasswordResetTokenVerify'
  );
  if (!user) {
    return next(
      new AppError(`User not found for this email: ${req.body.email}`, 400)
    );
  }
  // 2. Check if reset code is verified
  if (!user.PasswordResetTokenVerify) {
    return next(new AppError('Reset code has not been verified', 400));
  }
  // 3. Update user's password and clear reset code fields
  user.password = req.body.newPassword;
  user.changePasswordAt = new Date();
  user.PasswordResetToken = undefined;
  user.PasswordResetTokenExpire = undefined;
  user.PasswordResetTokenVerify = undefined;
  await user.save();
  // 4. Send response
  res.status(200).json({
    status: 'success',
    message: 'Password has been reset successfully'
  });
};
