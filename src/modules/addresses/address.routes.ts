import { Router } from 'express';
import validate from '../../shared/middlewares/validate.middleware';
import { allowedTo, protect } from '../auth';
import * as addressController from './address.controller';
import {
  addAddressSchema,
  getAddressSchema,
  removeAddressSchema
} from './address.validation';

const router = Router();

router.use(protect, allowedTo('user'));

router
  .route('/')
  .get(addressController.getAddresses)
  .post(validate(addAddressSchema), addressController.addAddress)
  .delete(addressController.clearAddresses);

router
  .route('/:addressId')
  .get(validate(getAddressSchema), addressController.getSingleAddress)
  .delete(validate(removeAddressSchema), addressController.removeAddress);

export default router;
