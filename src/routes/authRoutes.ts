import { Router } from 'express';
import * as authController from '../controllers/authController';
import validate from '../middlewares/validateMiddleware';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signUpSchema,
  verifyResetCodeSchema
} from '../validations/authValidation';

const router = Router();

router.post('/signup', validate(signUpSchema), authController.signUp);
router.post('/login', validate(loginSchema), authController.login);
router.post('/logout', authController.protect, authController.logout);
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
