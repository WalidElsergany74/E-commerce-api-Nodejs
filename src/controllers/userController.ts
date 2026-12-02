import * as factory from './handlersFactory';
import UserModel from '../models/userModel';
import { uploadSingleImage } from '../middlewares/uploadSingleImageMiddleware';
import { NextFunction, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';
import AppError from '../utils/appError';
import bcrypt from 'bcryptjs';
import slugify from 'slugify';

// Upload and Store image
export const uploadUserImage = uploadSingleImage('profileImage');

// Processing Image
export const resizeImage = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const filename = `user-${uuidv4()}-${Date.now()}.jpeg`;
  if (!req.file) return next();
  await sharp(req.file.buffer)
    .resize(600, 600)
    .toFormat('jpeg')
    .jpeg({ quality: 95 })
    .toFile(`src/uploads/users/${filename}`);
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
      ...(req.body.name && { slug: slugify(req.body.name, { lower: true }) })
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!document) {
    throw new AppError(`No document for this id ${id}`, 404);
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
    throw new AppError(`No document for this id ${id}`, 404);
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
