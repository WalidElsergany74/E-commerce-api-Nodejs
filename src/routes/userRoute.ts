import { Router } from 'express';
import validate from '../middlewares/validateMiddleware';
import * as authController from '../controllers/authController';
import * as userController from '../controllers/userController';
import {
  changeUserPasswordSchema,
  createUserSchema,
  deleteUserSchema,
  getUserSchema,
  updateUserSchema
} from '../validations/userValidation';

const router = Router();

router.use(authController.protect);

// جميع راوتات اليوزرز تتطلب تسجيل دخول
router.use(authController.protect);

router.put(
  '/changepassword/:id',
  authController.allowedTo('admin'),
  validate(changeUserPasswordSchema),
  userController.changePassword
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
