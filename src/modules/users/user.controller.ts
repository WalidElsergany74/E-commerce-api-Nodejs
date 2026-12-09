import * as factory from '../../shared/utils/handlersFactory';
import UserModel from './user.model';
import { uploadSingleImage } from '../../shared/middlewares/upload.middleware';
import { NextFunction, Request, Response } from 'express';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import AppError from '../../shared/utils/appError';
import bcrypt from 'bcryptjs';
import slugify from 'slugify';
import createToken from '../../shared/utils/createToken';
import { getUploadPath } from '../../shared/utils/uploads';

// Upload and Store image
export const uploadUserImage = uploadSingleImage('profileImage');

// Processing Image
export const resizeImage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const filename = `user-${randomUUID()}-${Date.now()}.jpeg`;
  if (!req.file) return next();
  await sharp(req.file.buffer)
    .resize(600, 600)
    .toFormat('jpeg')
    .jpeg({ quality: 95 })
    .toFile(getUploadPath('users', filename));
  // Save image into db
  req.body.profileImage = filename;
  next();
};
// @desc   GET all users
// @route  GET /api/v1/users
// @access private
export const getUsers = factory.getAll(UserModel, 'Users');

// @desc Get single user
// @route GET /api/v1/users/:id
// @access private
export const getSingleUser = factory.getOne(UserModel);

// @desc Create single user
// @route POST /api/v1/users
// @access private
export const createUser = factory.createOne(UserModel);

// @desc PUT  user
// @route PUT /api/v1/users/:id
// @access private
export const updateUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const document = await UserModel.findByIdAndUpdate(
    id,
    {
      name: req.body.name,
      phone: req.body.phone,
      profileImage: req.body.profileImage,
      email: req.body.email,
      role: req.body.role,
      active: req.body.active,
      ...(req.body.name && { slug: slugify(req.body.name, { lower: true }) })
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!document) {
    throw new AppError(res.__('DOCUMENT_NOT_FOUND', { id: String(id) }), 404);
  }

  res.status(200).json({
    status: 'success',
    data: document
  });
};

// @desc Change password single user
// @route PUT /api/v1/users/changepassword/:id
// @access private

export const changePassword = async (req: Request, res: Response) => {
  const { id } = req.params;
  const document = await UserModel.findByIdAndUpdate(
    id,
    {
      password: await bcrypt.hash(req.body.password, 12),
      changePasswordAt: Date.now()
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!document) {
    throw new AppError(res.__('DOCUMENT_NOT_FOUND', { id: String(id) }), 404);
  }

  res.status(200).json({
    status: 'success',
    data: document
  });
};

// @desc DELETE  user
// @route DELETE /api/v1/users/:id
// @access private
export const deleteUser = factory.deleteOne(UserModel);

// @desc Get logged user data
// @route GET /api/v1/users/me
// @access private
export const getLoggedUserData = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return next(new AppError(res.__('NOT_LOGGED_IN'), 401));
  }
  req.params.id = req.user._id.toString();
  next();
};

// @desc Update logged user Data
// @route PUT /api/v1/users/me
// @access private
export const updateLoggedUserData = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(res.__('NOT_LOGGED_IN'), 401);
  }
  const document = await UserModel.findByIdAndUpdate(
    req.user._id,
    {
      name: req.body.name,
      phone: req.body.phone,
      profileImage: req.body.profileImage,
      email: req.body.email,
      ...(req.body.name && { slug: slugify(req.body.name, { lower: true }) })
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!document) {
    throw new AppError(
      res.__('DOCUMENT_NOT_FOUND', { id: String(req.user._id) }),
      404
    );
  }

  res.status(200).json({
    status: 'success',
    data: document
  });
};

export const updateLoggedUserPassword = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(res.__('NOT_LOGGED_IN'), 401);
  }
  const document = await UserModel.findByIdAndUpdate(
    req.user._id,
    {
      password: await bcrypt.hash(req.body.password, 12),
      changePasswordAt: new Date()
    },
    {
      new: true,
      runValidators: true
    }
  );
  if (!document) {
    throw new AppError(
      res.__('DOCUMENT_NOT_FOUND', { id: String(req.user._id) }),
      404
    );
  }
  const token = createToken(document._id);
  res.status(200).json({
    status: 'success',
    data: document,
    token
  });
};

export const deleteLoggedUser = async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(res.__('NOT_LOGGED_IN'), 401);
  }
  const document = await UserModel.findByIdAndUpdate(
    req.user._id,
    { active: false, logoutAt: new Date() },
    { new: true }
  );
  if (!document) {
    throw new AppError(
      res.__('DOCUMENT_NOT_FOUND', { id: String(req.user._id) }),
      404
    );
  }
  res.status(200).json({
    status: 'success',
    message: res.__('ACCOUNT_DEACTIVATED_SUCCESS'),
    data: null
  });
};

// @desc   Force logout a user (Admin only)
// @route  POST /api/v1/users/logout/:id
// @access private (Admin)
export const logoutUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  const user = await UserModel.findByIdAndUpdate(
    id,
    { logoutAt: new Date() },
    { new: true }
  );
  if (!user) {
    throw new AppError(res.__('DOCUMENT_NOT_FOUND', { id: String(id) }), 404);
  }
  res.status(200).json({
    status: 'success',
    message: res.__('USER_LOGOUT_SUCCESS')
  });
};
