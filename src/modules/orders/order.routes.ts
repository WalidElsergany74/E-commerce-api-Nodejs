import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import validate from '../../shared/middlewares/validate.middleware';
import {
  createOrder,
  filterOrdersForLoggedUser,
  getAllOrders,
  getSingleOrder
} from './order.controller';
import { createOrderSchema, getOrderSchema } from './order.validation';

const router = Router();

router.use(protect);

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

export default router;
