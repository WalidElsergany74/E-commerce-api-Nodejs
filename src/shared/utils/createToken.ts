import jwt, { type SignOptions } from 'jsonwebtoken';
import { type Types } from 'mongoose';

const createToken = (payload: Types.ObjectId | string) =>
  jwt.sign({ userId: payload }, process.env.JWT_SECRET_KEY as string, {
    expiresIn: process.env.JWT_EXPIRE_IN as SignOptions['expiresIn']
  });

export default createToken;
