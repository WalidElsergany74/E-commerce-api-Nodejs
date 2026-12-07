import { type NextFunction, type Request, type Response } from 'express';
import { Types } from 'mongoose';
import CartModel, { type ICart } from './cart.model';
import { ProductModel } from '../products';
import AppError from '../../shared/utils/appError';
import { CouponModel } from '../coupons';
import { type ICoupon } from '../coupons/coupon.model';

const cartPopulateOpt = {
  path: 'cart_items.product',
  select: 'title imageCover price priceAfterDiscount stock category',
  populate: { path: 'category', select: 'name' }
};

export const calcTotalCartPrice = (
  cart: ICart,
  coupon: ICoupon | null = null
): number => {
  const total = cart.cart_items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );
  cart.totalCartPrice = Math.round(total * 100) / 100;
  cart.totalCartPriceAfterDiscount = undefined;
  if (coupon) {
    const discount = cart.totalCartPrice * (coupon.discount / 100);
    const finalPrice = cart.totalCartPrice - discount;
    cart.totalCartPriceAfterDiscount = Math.round(finalPrice * 100) / 100;
  }
  return cart.totalCartPrice;
};

const calcTotalQuantity = (items: { quantity: number }[]): number =>
  items.reduce((sum, item) => sum + item.quantity, 0);

export const sendCartResponse = async (
  res: Response,
  message: string,
  cart: ICart,
  statusCode = 200
): Promise<void> => {
  if (cart.cart_items.length > 0) {
    await cart.populate(cartPopulateOpt);
  }

  res.status(statusCode).json({
    status: 'success',
    message,
    numOfCartItems: cart.cart_items.length,
    totalQuantity: calcTotalQuantity(cart.cart_items),
    data: cart
  });
};

// @desc   Add product to logged-in user's cart
// @route  POST /api/v1/cart
// @access private (user)
export const addProductToCart = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?._id;
  if (!userId) {
    return next(new AppError('Please log in to access this route', 401));
  }

  const {
    product,
    size,
    color,
    quantity = 1
  } = req.body as {
    product: string;
    size?: string;
    color?: string;
    quantity?: number;
  };

  const productDoc = await ProductModel.findById(product);
  if (!productDoc) {
    return next(new AppError('Product not found', 404));
  }

  const itemPrice = productDoc.priceAfterDiscount ?? productDoc.price;
  let cart = await CartModel.findOne({ user: userId });

  if (!cart) {
    if (quantity > productDoc.stock) {
      return next(
        new AppError('Requested quantity exceeds available stock', 400)
      );
    }

    cart = new CartModel({
      user: userId,
      cart_items: [
        {
          _id: new Types.ObjectId(),
          product: productDoc._id,
          size,
          color,
          quantity,
          price: itemPrice
        }
      ]
    });
  } else {
    const existingItem = cart.cart_items.find(
      (item) =>
        item.product.toString() === product &&
        item.size === size &&
        item.color === color
    );

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (newQuantity > productDoc.stock) {
        return next(
          new AppError('Requested quantity exceeds available stock', 400)
        );
      }
      existingItem.quantity = newQuantity;
      existingItem.price = itemPrice;
    } else {
      if (quantity > productDoc.stock) {
        return next(
          new AppError('Requested quantity exceeds available stock', 400)
        );
      }
      cart.cart_items.push({
        _id: new Types.ObjectId(),
        product: productDoc._id,
        size,
        color,
        quantity,
        price: itemPrice
      });
    }
  }

  calcTotalCartPrice(cart);
  await cart.save();

  await sendCartResponse(res, 'Product added to cart successfully', cart);
};

// @desc   Get logged-in user's cart
// @route  GET /api/v1/cart
// @access private (user)
export const getCartUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?._id;
  if (!userId) {
    return next(new AppError('Please log in to access this route', 401));
  }

  const cart = await CartModel.findOne({ user: userId });

  if (!cart) {
    res.status(200).json({
      status: 'success',
      message: 'Cart is empty',
      numOfCartItems: 0,
      totalQuantity: 0,
      data: {
        user: userId,
        cart_items: [],
        totalCartPrice: 0
      }
    });
    return;
  }

  await sendCartResponse(res, 'Cart fetched successfully', cart);
};

// @desc   Get cart items count for navbar badge (lightweight, no populate)
// @route  GET /api/v1/cart/count
// @access private (user)
export const getCartCount = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?._id;
  if (!userId) {
    return next(new AppError('Please log in to access this route', 401));
  }

  const cart = await CartModel.findOne({ user: userId })
    .select('cart_items.quantity')
    .lean();

  const items = cart?.cart_items ?? [];

  res.status(200).json({
    status: 'success',
    data: {
      numOfCartItems: items.length,
      totalQuantity: calcTotalQuantity(items)
    }
  });
};

// @desc   Delete specific item from cart
// @route  DELETE /api/v1/cart/:cartItemId
// @access private (user)
export const removeCartItem = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?._id;
  if (!userId) {
    return next(new AppError('Please log in to access this route', 401));
  }

  const { cartItemId } = req.params as { cartItemId: string };

  const updatedCart = await CartModel.findOneAndUpdate(
    { user: userId, 'cart_items._id': cartItemId },
    { $pull: { cart_items: { _id: cartItemId } } },
    { new: true }
  );

  if (!updatedCart) {
    return next(
      new AppError(`No cart item found for this id: ${cartItemId}`, 404)
    );
  }

  calcTotalCartPrice(updatedCart);
  await updatedCart.save();

  await sendCartResponse(
    res,
    'Item removed from cart successfully',
    updatedCart
  );
};

// @desc   Clear logged-in user's cart
// @route  DELETE /api/v1/cart
// @access private (user)
export const clearCart = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?._id;
  if (!userId) {
    return next(new AppError('Please log in to access this route', 401));
  }

  const updatedCart = await CartModel.findOneAndUpdate(
    { user: userId },
    {
      $set: { cart_items: [], totalCartPrice: 0 },
      $unset: { totalCartPriceAfterDiscount: '' }
    },
    { new: true }
  );

  if (!updatedCart) {
    res.status(200).json({
      status: 'success',
      message: 'Cart cleared successfully',
      numOfCartItems: 0,
      totalQuantity: 0,
      data: {
        user: userId,
        cart_items: [],
        totalCartPrice: 0
      }
    });
    return;
  }

  await sendCartResponse(res, 'Cart cleared successfully', updatedCart);
};

// @desc   Update cart item quantity for logged-in user
// @route  PUT /api/v1/cart/:cartItemId
// @access private (user)
export const updateQuantity = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?._id;
  if (!userId) {
    return next(new AppError('Please log in to access this route', 401));
  }

  const { quantity } = req.body as { quantity: number };
  const { cartItemId } = req.params as { cartItemId: string };

  const cart = await CartModel.findOne({ user: userId });
  if (!cart) {
    return next(new AppError('There is no cart for this user', 404));
  }

  const cartItem = cart.cart_items.find(
    (item) => item._id.toString() === cartItemId
  );
  if (!cartItem) {
    return next(new AppError('There is no cart item for this id', 404));
  }

  const productDoc = await ProductModel.findById(cartItem.product).select(
    'stock price priceAfterDiscount'
  );
  if (!productDoc) {
    return next(new AppError('Product not found', 404));
  }
  if (quantity > productDoc.stock) {
    return next(
      new AppError('Requested quantity exceeds available stock', 400)
    );
  }

  cartItem.quantity = quantity;
  cartItem.price = productDoc.priceAfterDiscount ?? productDoc.price;

  calcTotalCartPrice(cart);
  await cart.save();

  await sendCartResponse(res, 'Cart item updated successfully', cart);
};

// @desc   Apply coupon on logged-in user's cart
// @route  PUT /api/v1/cart/apply-coupon
// @access private (user)
export const applyCouponCart = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const userId = req.user?._id;
  if (!userId) {
    return next(new AppError('Please log in to access this route', 401));
  }

  // Matches `coupon` in applyCouponSchema (already trimmed & uppercased by Zod)
  const { coupon: couponName } = req.body as { coupon: string };
  const coupon = await CouponModel.findOne({
    name: couponName,
    expire: { $gt: new Date() }
  });

  if (!coupon) {
    return next(new AppError('Coupon is invalid or expired', 400));
  }

  const cart = await CartModel.findOne({ user: userId });
  if (!cart || cart.cart_items.length === 0) {
    return next(new AppError('Your cart is empty', 400));
  }

  calcTotalCartPrice(cart, coupon);
  await cart.save();

  await sendCartResponse(res, 'Coupon applied successfully', cart);
};
