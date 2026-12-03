import { Router } from 'express';
import validate from '../../shared/middlewares/validate.middleware';
import { allowedTo, protect } from '../auth';
import * as userController from './user.controller';
import {
  changeLoggedUserPasswordSchema,
  changeUserPasswordSchema,
  createUserSchema,
  deleteUserSchema,
  getUserSchema,
  logoutUserSchema,
  updateLoggedUserSchema,
  updateUserSchema
} from './user.validation';

const router = Router();

// جميع راوتات اليوزرز تتطلب تسجيل دخول
router.use(protect);

router
  .route('/me')
  .get(
    allowedTo('admin', 'manager', 'user'),
    userController.getLoggedUserData,
    userController.getSingleUser
  )
  .put(
    allowedTo('admin', 'manager', 'user'),
    userController.uploadUserImage,
    userController.resizeImage,
    validate(updateLoggedUserSchema),
    userController.updateLoggedUserData
  )
  .delete(
    allowedTo('admin', 'manager', 'user'),
    userController.deleteLoggedUser
  );

router.put(
  '/changepassword/me',
  allowedTo('admin', 'manager', 'user'),
  validate(changeLoggedUserPasswordSchema),
  userController.updateLoggedUserPassword
);

router.put(
  '/changepassword/:id',
  allowedTo('admin'),
  validate(changeUserPasswordSchema),
  userController.changePassword
);

router.post(
  '/logout/:id',
  allowedTo('admin'),
  validate(logoutUserSchema),
  userController.logoutUser
);

router
  .route('/')
  .get(allowedTo('admin', 'manager'), userController.getUsers)
  .post(
    allowedTo('admin'),
    userController.uploadUserImage,
    userController.resizeImage,
    validate(createUserSchema),
    userController.createUser
  );

router
  .route('/:id')
  .get(
    allowedTo('admin', 'manager'),
    validate(getUserSchema),
    userController.getSingleUser
  )
  .put(
    allowedTo('admin'),
    userController.uploadUserImage,
    userController.resizeImage,
    validate(updateUserSchema),
    userController.updateUser
  )
  .delete(
    allowedTo('admin'),
    validate(deleteUserSchema),
    userController.deleteUser
  );

export default router;
