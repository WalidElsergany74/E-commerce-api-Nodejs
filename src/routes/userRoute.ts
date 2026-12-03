import { Router } from 'express';
import validate from '../middlewares/validateMiddleware';
import * as authController from '../controllers/authController';
import * as userController from '../controllers/userController';
import {
  changeLoggedUserPasswordSchema,
  changeUserPasswordSchema,
  createUserSchema,
  deleteUserSchema,
  getUserSchema,
  logoutUserSchema,
  updateLoggedUserSchema,
  updateUserSchema
} from '../validations/userValidation';

const router = Router();

// جميع راوتات اليوزرز تتطلب تسجيل دخول
router.use(authController.protect);

router
  .route('/me')
  .get(
    authController.allowedTo('admin', 'manager', 'user'),
    userController.getLoggedUserData,
    userController.getSingleUser
  )
  .put(
    authController.allowedTo('admin', 'manager', 'user'),
    userController.uploadUserImage,
    userController.resizeImage,
    validate(updateLoggedUserSchema),
    userController.updateLoggedUserData
  )
  .delete(
    authController.allowedTo('admin', 'manager', 'user'),
    userController.deleteLoggedUser
  );

router.put(
  '/changepassword/me',
  authController.allowedTo('admin', 'manager', 'user'),
  validate(changeLoggedUserPasswordSchema),
  userController.updateLoggedUserPassword
);

router.put(
  '/changepassword/:id',
  authController.allowedTo('admin'),
  validate(changeUserPasswordSchema),
  userController.changePassword
);

router.post(
  '/logout/:id',
  authController.allowedTo('admin'),
  validate(logoutUserSchema),
  userController.logoutUser
);

router
  .route('/')
  .get(authController.allowedTo('admin', 'manager'), userController.getUsers)
  .post(
    authController.allowedTo('admin'),
    userController.uploadUserImage,
    userController.resizeImage,
    validate(createUserSchema),
    userController.createUser
  );

router
  .route('/:id')
  .get(
    authController.allowedTo('admin', 'manager'),
    validate(getUserSchema),
    userController.getSingleUser
  )
  .put(
    authController.allowedTo('admin'),
    userController.uploadUserImage,
    userController.resizeImage,
    validate(updateUserSchema),
    userController.updateUser
  )
  .delete(
    authController.allowedTo('admin'),
    validate(deleteUserSchema),
    userController.deleteUser
  );

export default router;
