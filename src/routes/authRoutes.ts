import { Router } from 'express';
import * as authController from '../controllers/authController';
import validate from '../middlewares/validateMiddleware';
import { loginSchema, signUpSchema } from '../validations/authValidation';

const router = Router();

router.post('/signup', validate(signUpSchema), authController.signUp);
router.post('/login', validate(loginSchema), authController.login);
export default router;
