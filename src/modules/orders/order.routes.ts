import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import validate from '../../shared/middlewares/validate.middleware';
import {
  checkoutSession,
  createOrder,
  filterOrdersForLoggedUser,
  getAllOrders,
  getSingleOrder,
  updateOrderToDelivered,
  updateOrderToPaid
} from './order.controller';
import { createOrderSchema, getOrderSchema } from './order.validation';

const router = Router();

router.use(protect);

router.post(
  '/checkout',
  allowedTo('user'),
  validate(createOrderSchema),
  checkoutSession
);

router
  .route('/')
  .get(
    allowedTo('user', 'admin', 'manager'),
    filterOrdersForLoggedUser,
    getAllOrders
  )
  .post(allowedTo('user'), validate(createOrderSchema), createOrder);

router
  .route('/:id')
  .get(
    allowedTo('user', 'admin', 'manager'),
    validate(getOrderSchema),
    filterOrdersForLoggedUser,
    getSingleOrder
  );

router.put(
  '/:id/paid',
  allowedTo('admin', 'manager'),
  validate(getOrderSchema),
  updateOrderToPaid
);

router.put(
  '/:id/delivered',
  allowedTo('admin', 'manager'),
  validate(getOrderSchema),
  updateOrderToDelivered
);

export default router;
