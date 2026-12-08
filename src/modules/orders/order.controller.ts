import Stripe from 'stripe';
import { type NextFunction, type Request, type Response } from 'express';
import { CartModel } from '../cart';
import { ProductModel } from '../products';
import AppError from '../../shared/utils/appError';
import OrderModel from './order.model';
import * as factory from '../../shared/utils/handlersFactory';

let stripeInstance: Stripe | null = null;

const getStripe = (): Stripe => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new AppError('Stripe secret key is not configured', 500);
  }
  if (!stripeInstance) {
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeInstance;
};

// @desc   Create cash order
// @route  POST /api/v1/orders
// @access private (user)
export const createOrder = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return next(new AppError('Please log in to access this route', 401));
  }

  // app settings
  const taxPrice = 0;
  const shippingPrice = 0;

  // 1. Get cart by user and check if it exists and is not empty
  const cart = await CartModel.findOne({ user: req.user._id });
  if (!cart || cart.cart_items.length === 0) {
    return next(new AppError('No cart for this user or cart is empty', 404));
  }

  // 2. Check if cart has discount and calculate total order price
  const cartPrice = cart.totalCartPriceAfterDiscount ?? cart.totalCartPrice;
  const totalOrderPrice =
    Math.round((cartPrice + taxPrice + shippingPrice) * 100) / 100;

  // 3. Create order with default cash payment method
  const order = await OrderModel.create({
    user: req.user._id,
    cart_items: cart.cart_items,
    shippingAddress: req.body.shippingAddress,
    taxPrice,
    shippingPrice,
    totalOrderPrice,
    paymentMethodType: 'cash'
  });

  // 4. Decrement product stock and increment sold count
  if (order) {
    const bulkOptions = cart.cart_items.map((item) => ({
      updateOne: {
        filter: { _id: item.product },
        update: { $inc: { stock: -item.quantity, sold: item.quantity } }
      }
    }));
    await ProductModel.bulkWrite(bulkOptions, {});

    // 5. Clear cart
    await cart.deleteOne();
  }

  // 6. Send response
  res.status(201).json({
    status: 'success',
    message: 'Order created successfully',
    data: order
  });
};

const orderPopulateOpt = [
  { path: 'user', select: 'name profileImage email phone' },
  { path: 'cart_items.product', select: 'title imageCover' }
];

// @desc   Restrict GET /orders to logged-in user's own orders when role is 'user'
export const filterOrdersForLoggedUser = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    return next(new AppError('Please log in to access this route', 401));
  }

  res.locals.filterObject =
    req.user.role === 'user' ? { user: req.user._id } : {};
  next();
};

// @desc   Get all orders (own orders for user; all orders for admin & manager)
// @route  GET /api/v1/orders
// @access private (user, admin, manager)
export const getAllOrders = factory.getAll(
  OrderModel,
  'Orders',
  orderPopulateOpt
);

// @desc   Get single order
// @route  GET /api/v1/orders/:id
// @access private (user, admin, manager)
export const getSingleOrder = factory.getOne(OrderModel, orderPopulateOpt);

// @desc   Update order status to paid
// @route  PUT /api/v1/orders/:id/paid
// @access private (admin, manager)
export const updateOrderToPaid = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const order = await OrderModel.findById(req.params.id);
  if (!order) {
    return next(
      new AppError(`No order found for this id: ${req.params.id}`, 404)
    );
  }

  if (order.isPaid) {
    return next(new AppError('Order is already marked as paid', 400));
  }

  order.isPaid = true;
  order.paidAt = new Date();
  await order.save();
  await order.populate(orderPopulateOpt);

  res.status(200).json({
    status: 'success',
    message: 'Order updated to paid successfully',
    data: order
  });
};

// @desc   Update order status to delivered
// @route  PUT /api/v1/orders/:id/delivered
// @access private (admin, manager)
export const updateOrderToDelivered = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const order = await OrderModel.findById(req.params.id);
  if (!order) {
    return next(
      new AppError(`No order found for this id: ${req.params.id}`, 404)
    );
  }

  if (order.isDelivered) {
    return next(new AppError('Order is already marked as delivered', 400));
  }

  order.isDelivered = true;
  order.deliveredAt = new Date();
  await order.save();
  await order.populate(orderPopulateOpt);

  res.status(200).json({
    status: 'success',
    message: 'Order updated to delivered successfully',
    data: order
  });
};

// @desc   Create Stripe checkout session
// @route  POST /api/v1/orders/checkout
// @access private (user)
export const checkoutSession = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user) {
    return next(new AppError('Please log in to access this route', 401));
  }

  // app settings
  const taxPrice = 0;
  const shippingPrice = 0;

  // 1. Get cart by user and check if it exists and is not empty
  const cart = await CartModel.findOne({ user: req.user._id });
  if (!cart || cart.cart_items.length === 0) {
    return next(new AppError('No cart for this user or cart is empty', 404));
  }

  // 2. Check if cart has discount and calculate total order price
  const cartPrice = cart.totalCartPriceAfterDiscount ?? cart.totalCartPrice;
  const totalOrderPrice =
    Math.round((cartPrice + taxPrice + shippingPrice) * 100) / 100;

  // 3. Create Stripe checkout session
  const session = await getStripe().checkout.sessions.create({
    line_items: [
      {
        price_data: {
          currency: 'egp',
          unit_amount: Math.round(totalOrderPrice * 100),
          product_data: {
            name: req.user.name
          }
        },
        quantity: 1
      }
    ],
    mode: 'payment',
    success_url: `${req.protocol}://${req.get('host')}/orders`,
    cancel_url: `${req.protocol}://${req.get('host')}/cart`,
    customer_email: req.user.email,
    client_reference_id: cart._id.toString(),
    metadata: req.body?.shippingAddress
  });

  // 4. Send session to response
  res.status(200).json({
    status: 'success',
    message: 'successfully',
    session
  });
};
