import { Router } from 'express';
import * as authController from './auth.controller';
import { protect } from './auth.middleware';
import validate from '../../shared/middlewares/validate.middleware';
import { authLimiter } from '../../shared/middlewares/rateLimit.middleware';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signUpSchema,
  verifyResetCodeSchema
} from './auth.validation';

const router = Router();

router.post(
  '/signup',
  authLimiter,
  validate(signUpSchema),
  authController.signUp
);
router.post('/login', authLimiter, validate(loginSchema), authController.login);
router.post('/logout', protect, authController.logout);
router.post(
  '/forgotpassword',
  authLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);
router.post(
  '/verifyResetPassword',
  authLimiter,
  validate(verifyResetCodeSchema),
  authController.verifyResetCode
);
router.post(
  '/resetPassword',
  authLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);
export default router;
