import { Router } from 'express';
import { allowedTo, protect } from '../auth';
import validate from '../../shared/middlewares/validate.middleware';
import { createOrder } from './order.controller';
import { createOrderSchema } from './order.validation';

const router = Router();

router.use(protect);

router.post('/', allowedTo('user'), validate(createOrderSchema), createOrder);

export default router;
