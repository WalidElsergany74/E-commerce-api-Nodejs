import { type Request, type Response } from 'express';
import AppError from '../../shared/utils/appError';
import { UserModel } from '../users';

// @desc   Get logged-in user's addresses
// @route  GET /api/v1/addresses
// @access private (user)
export const getAddresses = async (req: Request, res: Response) => {
  const user = await UserModel.findById(req.user?._id).select('addresses');

  if (!user) {
    throw new AppError('User not found', 404);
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
  const address = user?.addresses.find(
    (addr) => addr._id.toString() === req.params.addressId
  );

  if (!address) {
    throw new AppError(
      `No address found for this id: ${req.params.addressId}`,
      404
    );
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
    throw new AppError('User not found', 404);
  }

  res.status(201).json({
    status: 'success',
    message: 'Address added successfully',
    results: user.addresses.length,
    data: user.addresses
  });
};

// @desc   Remove address from logged-in user's addresses
// @route  DELETE /api/v1/addresses/:addressId
// @access private (user)
export const removeAddress = async (req: Request, res: Response) => {
  const user = await UserModel.findOneAndUpdate(
    { _id: req.user?._id, 'addresses._id': req.params.addressId },
    { $pull: { addresses: { _id: req.params.addressId } } },
    { new: true }
  ).select('addresses');

  if (!user) {
    throw new AppError(
      `No address found for this id: ${req.params.addressId}`,
      404
    );
  }

  res.status(200).json({
    status: 'success',
    message: 'Address removed successfully',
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
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Addresses cleared successfully',
    results: 0,
    data: []
  });
};
