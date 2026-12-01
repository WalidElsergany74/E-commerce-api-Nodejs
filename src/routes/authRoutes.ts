import { Router } from 'express';
import * as authController from '../controllers/authController';
import validate from '../middlewares/validateMiddleware';
import { signUpSchema } from '../validations/authValidation';

const router = Router();

router.post('/signup', validate(signUpSchema), authController.signUp);

export default router;
