import { Router } from 'express';
import * as authController from './auth.controller';
import { protect } from './auth.middleware';
import validate from '../../shared/middlewares/validate.middleware';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signUpSchema,
  verifyResetCodeSchema
} from './auth.validation';

const router = Router();

router.post('/signup', validate(signUpSchema), authController.signUp);
router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', protect, authController.logout);
router.post(
  '/forgotpassword',
  validate(forgotPasswordSchema),
  authController.forgotPassword
);
router.post(
  '/verifyResetPassword',
  validate(verifyResetCodeSchema),
  authController.verifyResetCode
);
router.post(
  '/resetPassword',
  validate(resetPasswordSchema),
  authController.resetPassword
);
export default router;
