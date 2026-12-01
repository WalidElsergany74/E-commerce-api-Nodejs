import { Request, Response } from 'express';
import UserModel from '../models/userModel';
import jwt, { type SignOptions } from 'jsonwebtoken';
import slugify from 'slugify';

export const signUp = async (req: Request, res: Response) => {
  // 1. Create User in db with payload data
  const newUser = await UserModel.create({
    name: req.body.name,
    email: req.body.email,
    password: req.body.password,
    phone: req.body.phone,
    profileImage: req.body.profileImage,
    slug: slugify(req.body.name)
  });
  // 2. make a new token with jwt
  const token = jwt.sign(
    { userId: newUser._id },
    process.env.JWT_SECRECT_KEY as string,
    {
      expiresIn: process.env.JWT_EXPIRE_IN as SignOptions['expiresIn']
    }
  );
  // 3. Send response with token
  res.status(201).json({
    data: newUser,
    token
  });
};
