import { Router } from 'express';
import validate from '../middlewares/validateMiddleware';
import * as userController from '../controllers/userController';
import {
  createUserSchema,
  deleteUserSchema,
  getUserSchema,
  updateUserSchema
} from '../validations/userValidation';

const router = Router();

router.put('/changepassword/:id', userController.changePassword);
router
  .route('/')
  .get(userController.getUsers)
  .post(
    userController.uploadUserImage,
    userController.resizeImage,
    validate(createUserSchema),
    userController.createUser
  );

router
  .route('/:id')
  .get(validate(getUserSchema), userController.getSingleUser)
  .put(
    userController.uploadUserImage,
    userController.resizeImage,
    validate(updateUserSchema),
    userController.updateUser
  )
  .delete(validate(deleteUserSchema), userController.deleteUser);

export default router;
