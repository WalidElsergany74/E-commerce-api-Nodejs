import Stripe from 'stripe';
import { type NextFunction, type Request, type Response } from 'express';
import dbConnection from '../../config/database';
import { CartModel } from '../cart';
import { ProductModel } from '../products';
import { UserModel } from '../users';
import AppError from '../../shared/utils/appError';
import { localizeData } from '../../shared/utils/localize';
import OrderModel from './order.model';
import * as factory from '../../shared/utils/handlersFactory';

let stripeInstance: Stripe | null = null;

const getStripe = (res?: Response): Stripe => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new AppError(
      res
        ? res.__('STRIPE_NOT_CONFIGURED')
        : 'Stripe secret key is not configured',
      500
    );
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
    return next(new AppError(res.__('PLEASE_LOGIN'), 401));
  }

  // app settings
  const taxPrice = 0;
  const shippingPrice = 0;

  // 1. Get cart by user and check if it exists and is not empty
  const cart = await CartModel.findOne({ user: req.user._id });
  if (!cart || cart.cart_items.length === 0) {
    return next(new AppError(res.__('ORDER_NO_CART'), 404));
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
    message: res.__('ORDER_CREATED'),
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
    return next(new AppError(res.__('PLEASE_LOGIN'), 401));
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
      new AppError(
        res.__('ORDER_NOT_FOUND_ID', { id: String(req.params.id) }),
        404
      )
    );
  }

  if (order.isPaid) {
    return next(new AppError(res.__('ORDER_ALREADY_PAID'), 400));
  }

  order.isPaid = true;
  order.paidAt = new Date();
  await order.save();
  await order.populate(orderPopulateOpt);

  res.status(200).json({
    status: 'success',
    message: res.__('ORDER_PAID_SUCCESS'),
    data: localizeData(order, res.getLocale(), req.query.lang === 'all')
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
      new AppError(
        res.__('ORDER_NOT_FOUND_ID', { id: String(req.params.id) }),
        404
      )
    );
  }

  if (order.isDelivered) {
    return next(new AppError(res.__('ORDER_ALREADY_DELIVERED'), 400));
  }

  order.isDelivered = true;
  order.deliveredAt = new Date();
  await order.save();
  await order.populate(orderPopulateOpt);

  res.status(200).json({
    status: 'success',
    message: res.__('ORDER_DELIVERED_SUCCESS'),
    data: localizeData(order, res.getLocale(), req.query.lang === 'all')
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
    return next(new AppError(res.__('PLEASE_LOGIN'), 401));
  }

  // app settings
  const taxPrice = 0;
  const shippingPrice = 0;

  // 1. Get cart by user and check if it exists and is not empty
  const cart = await CartModel.findOne({ user: req.user._id });
  if (!cart || cart.cart_items.length === 0) {
    return next(new AppError(res.__('ORDER_NO_CART'), 404));
  }

  // 2. Check if cart has discount and calculate total order price
  const cartPrice = cart.totalCartPriceAfterDiscount ?? cart.totalCartPrice;
  const totalOrderPrice =
    Math.round((cartPrice + taxPrice + shippingPrice) * 100) / 100;

  // 3. Create Stripe checkout session
  const session = await getStripe(res).checkout.sessions.create({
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
    message: res.__('CHECKOUT_CREATED'),
    session
  });
};
const createCardOrder = async (
  session: Stripe.Checkout.Session
): Promise<void> => {
  await dbConnection();

  const cartId = session.client_reference_id;
  if (!cartId) return;

  // 1. Get cart and user
  const cart = await CartModel.findById(cartId);
  if (!cart || cart.cart_items.length === 0) return;

  const customerEmail =
    session.customer_email || session.customer_details?.email;
  const user = customerEmail
    ? await UserModel.findOne({ email: customerEmail })
    : null;

  const shippingAddress = session.metadata
    ? {
        details: session.metadata.details,
        city: session.metadata.city,
        phone: session.metadata.phone,
        postalCode: session.metadata.postalCode
      }
    : undefined;

  const orderPrice = (session.amount_total ?? 0) / 100;

  // 2. Create order with card payment method
  const order = await OrderModel.create({
    user: user ? user._id : cart.user,
    cart_items: cart.cart_items,
    shippingAddress,
    taxPrice: 0,
    shippingPrice: 0,
    totalOrderPrice: orderPrice,
    paymentMethodType: 'card',
    isPaid: true,
    paidAt: new Date()
  });

  // 3. Decrement product stock, increment sold count, and clear cart
  if (order) {
    const bulkOptions = cart.cart_items.map((item) => ({
      updateOne: {
        filter: { _id: item.product },
        update: { $inc: { stock: -item.quantity, sold: item.quantity } }
      }
    }));
    await ProductModel.bulkWrite(bulkOptions, {});
    await cart.deleteOne();
  }
};

// @desc   Stripe webhook handler (runs when checkout session is completed)
// @route  POST /webhook
// @access public (verified via Stripe signature)
export const webhookCheckout = async (
  req: Request,
  res: Response
): Promise<void> => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret =
    process.env.STRIPE_WEBHOOK_SECRET_KEY || process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || typeof sig !== 'string') {
    res.status(400).send('Webhook Error: Missing stripe-signature header');
    return;
  }

  if (!endpointSecret) {
    res
      .status(500)
      .send('Webhook Error: STRIPE_WEBHOOK_SECRET_KEY is not configured');
    return;
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(400).send(`Webhook Error: ${message}`);
    return;
  }

  if (event.type === 'checkout.session.completed') {
    await createCardOrder(event.data.object);
  }

  res.status(200).json({ received: true });
};
