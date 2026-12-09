import { type Request, type Response } from 'express';
import AppError from '../../shared/utils/appError';
import { UserModel } from '../users';

// @desc   Get logged-in user's addresses
// @route  GET /api/v1/addresses
// @access private (user)
export const getAddresses = async (req: Request, res: Response) => {
  const user = await UserModel.findById(req.user?._id).select('addresses');

  if (!user) {
    throw new AppError(res.__('USER_NOT_FOUND'), 404);
  }

  res.status(200).json({
    status: 'success',
    results: user.addresses.length,
    data: user.addresses
  });
};

// @desc   Get single address for logged-in user
// @route  GET /api/v1/addresses/:addressId
// @access private (user)
export const getSingleAddress = async (req: Request, res: Response) => {
  const user = await UserModel.findById(req.user?._id).select('addresses');
  const addressId = String(req.params.addressId);
  const address = user?.addresses.find(
    (addr) => addr._id.toString() === addressId
  );

  if (!address) {
    throw new AppError(res.__('ADDRESS_NOT_FOUND_ID', { id: addressId }), 404);
  }

  res.status(200).json({
    status: 'success',
    data: address
  });
};

// @desc   Add address to logged-in user's addresses
// @route  POST /api/v1/addresses
// @access private (user)
export const addAddress = async (req: Request, res: Response) => {
  const user = await UserModel.findByIdAndUpdate(
    req.user?._id,
    { $addToSet: { addresses: req.body } },
    { new: true, runValidators: true }
  ).select('addresses');

  if (!user) {
    throw new AppError(res.__('USER_NOT_FOUND'), 404);
  }

  res.status(201).json({
    status: 'success',
    message: res.__('ADDRESS_ADDED'),
    results: user.addresses.length,
    data: user.addresses
  });
};

// @desc   Remove address from logged-in user's addresses
// @route  DELETE /api/v1/addresses/:addressId
// @access private (user)
export const removeAddress = async (req: Request, res: Response) => {
  const addressId = String(req.params.addressId);
  const user = await UserModel.findOneAndUpdate(
    { _id: req.user?._id, 'addresses._id': addressId },
    { $pull: { addresses: { _id: addressId } } },
    { new: true }
  ).select('addresses');

  if (!user) {
    throw new AppError(res.__('ADDRESS_NOT_FOUND_ID', { id: addressId }), 404);
  }

  res.status(200).json({
    status: 'success',
    message: res.__('ADDRESS_REMOVED'),
    results: user.addresses.length,
    data: user.addresses
  });
};

// @desc   Clear logged-in user's addresses
// @route  DELETE /api/v1/addresses
// @access private (user)
export const clearAddresses = async (req: Request, res: Response) => {
  const user = await UserModel.findByIdAndUpdate(
    req.user?._id,
    { $set: { addresses: [] } },
    { new: true }
  ).select('addresses');

  if (!user) {
    throw new AppError(res.__('USER_NOT_FOUND'), 404);
  }

  res.status(200).json({
    status: 'success',
    message: res.__('ADDRESS_CLEARED'),
    results: 0,
    data: []
  });
};
