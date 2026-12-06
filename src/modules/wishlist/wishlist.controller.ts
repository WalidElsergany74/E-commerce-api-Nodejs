import { type Request, type Response } from 'express';
import { UserModel } from '../users';
import { ProductModel } from '../products';
import AppError from '../../shared/utils/appError';

const wishlistPopulateOpt = {
  path: 'wishlist',
  populate: [
    { path: 'category', select: 'name' },
    { path: 'brand', select: 'name' },
    { path: 'colors', select: 'name hexCode' },
    { path: 'sizes', select: 'name' }
  ]
};

// @desc   Get logged-in user's wishlist
// @route  GET /api/v1/wishlist
// @access private (user)
export const getWishlist = async (req: Request, res: Response) => {
  const user = await UserModel.findById(req.user?._id)
    .select('wishlist')
    .populate(wishlistPopulateOpt);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Wishlist fetched successfully',
    results: user.wishlist.length,
    data: user.wishlist
  });
};

// @desc   Toggle product in logged-in user's wishlist (add / remove)
// @route  POST /api/v1/wishlist/:productId
// @access private (user)
export const toggleWishlist = async (req: Request, res: Response) => {
  const userId = req.user?._id;
  const { productId } = req.params as { productId: string };

  // 1) Atomic remove if product is already in wishlist
  const removedUser = await UserModel.findOneAndUpdate(
    { _id: userId, wishlist: productId },
    { $pull: { wishlist: productId } },
    { new: true }
  ).select('wishlist');

  if (removedUser) {
    res.status(200).json({
      status: 'success',
      inWishlist: false,
      message: 'Product removed from your wishlist',
      results: removedUser.wishlist.length,
      data: removedUser.wishlist
    });
    return;
  }

  // 2) Verify product exists before adding
  const productExists = await ProductModel.exists({ _id: productId });
  if (!productExists) {
    throw new AppError(`No product found for this id: ${productId}`, 404);
  }

  // 3) Atomic add ($addToSet prevents duplicates under concurrent requests)
  const addedUser = await UserModel.findByIdAndUpdate(
    userId,
    { $addToSet: { wishlist: productId } },
    { new: true }
  ).select('wishlist');

  if (!addedUser) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Product added to your wishlist',
    results: addedUser.wishlist.length,
    data: addedUser.wishlist
  });
};

// @desc   Clear logged-in user's wishlist
// @route  DELETE /api/v1/wishlist
// @access private (user)
export const clearWishlist = async (req: Request, res: Response) => {
  const user = await UserModel.findByIdAndUpdate(
    req.user?._id,
    { $set: { wishlist: [] } },
    { new: true }
  ).select('wishlist');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Wishlist cleared successfully',
    results: 0,
    data: []
  });
};
