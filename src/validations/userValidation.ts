import { z } from 'zod';
import { idParamSchema, mongoIdSchema } from './commonSchemas';

const userBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Name must be 3 characters at least')
    .max(30, 'Name must be equal or less than 30 characters'),
  email: z.string().trim().email('Invalid email address'),
  phone: z
    .string()
    .trim()
    .min(8, 'Invalid phone number')
    .max(20, 'Invalid phone number'),
  profileImage: z
    .string()
    .trim()
    .min(1, 'Profile image cannot be empty')
    .optional(),
  role: z.enum(['user', 'admin']).optional()
});

const createUserBodySchema = userBaseSchema
  .extend({
    password: z.string().min(8, 'Password must be 8 characters at least'),
    passwordConfirmation: z.string().min(1, 'Password confirmation is required')
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords don't match",
    path: ['passwordConfirmation']
  });

export const getUserSchema = idParamSchema('user');

export const deleteUserSchema = idParamSchema('user');

export const createUserSchema = z.object({
  body: createUserBodySchema
});

export const updateUserSchema = z.object({
  params: z.object({
    id: mongoIdSchema('user')
  }),
  body: userBaseSchema
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update'
    })
});
