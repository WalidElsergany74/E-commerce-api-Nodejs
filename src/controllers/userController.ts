import * as factory from './handlersFactory';
import UserModel from '../models/userModel';
import { uploadSingleImage } from '../middlewares/uploadSingleImageMiddleware';
import { NextFunction, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import sharp from 'sharp';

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
export const updateUser = factory.updateOne(UserModel);

// @desc DELETE  user
// @route DELETE /api/v1/users/:id
// @access private
export const deleteUser = factory.deleteOne(UserModel);
