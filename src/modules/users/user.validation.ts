import { z } from 'zod';
import {
  idParamSchema,
  mongoIdSchema,
  phoneSchema
} from '../../shared/validations/common.schema';
import UserModel from './user.model';
import bcrypt from 'bcryptjs';

const userBaseSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, 'Name must be 3 characters at least')
    .max(30, 'Name must be equal or less than 30 characters'),
  email: z.string().trim().toLowerCase().email('Invalid email address'),
  phone: phoneSchema,
  profileImage: z
    .string()
    .trim()
    .min(1, 'Profile image cannot be empty')
    .optional(),
  role: z.enum(['user', 'manager', 'admin']).optional()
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

const changeUserPasswordBodySchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    password: z.string().min(8, 'Password must be 8 characters at least'),
    passwordConfirmation: z.string().min(1, 'Password confirmation is required')
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords don't match",
    path: ['passwordConfirmation']
  });

const checkUniqueEmail = async (
  email: string,
  ctx: z.RefinementCtx,
  excludeUserId?: string
) => {
  const filter = excludeUserId
    ? { email, _id: { $ne: excludeUserId } }
    : { email };

  const emailExists = await UserModel.exists(filter);
  if (emailExists) {
    ctx.addIssue({
      code: 'custom',
      path: ['body', 'email'],
      message: 'Email already in use'
    });
  }
};

const checkUniquePhone = async (
  phone: string,
  ctx: z.RefinementCtx,
  excludeUserId?: string
) => {
  const filter = excludeUserId
    ? { phone, _id: { $ne: excludeUserId } }
    : { phone };

  const phoneExists = await UserModel.exists(filter);
  if (phoneExists) {
    ctx.addIssue({
      code: 'custom',
      path: ['body', 'phone'],
      message: 'Phone already in use'
    });
  }
};

export const changeUserPasswordSchema = z
  .object({
    params: z.object({
      id: mongoIdSchema('user')
    }),
    body: changeUserPasswordBodySchema
  })
  .superRefine(async ({ params, body }, ctx) => {
    const user = await UserModel.findById(params.id).select('+password');
    if (!user) {
      ctx.addIssue({
        code: 'custom',
        path: ['params', 'id'],
        message: `No user found for this id: ${params.id}`
      });
      return;
    }

    const isCorrectPassword = await bcrypt.compare(
      body.currentPassword,
      user.password
    );
    if (!isCorrectPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'currentPassword'],
        message: 'Incorrect current password'
      });
    }
  });

export const getUserSchema = idParamSchema('user');

export const deleteUserSchema = idParamSchema('user');

export const logoutUserSchema = idParamSchema('user');

export const createUserSchema = z
  .object({
    body: createUserBodySchema
  })
  .superRefine(async ({ body }, ctx) => {
    await checkUniqueEmail(body.email, ctx);
    await checkUniquePhone(body.phone, ctx);
  });

export const updateUserSchema = z
  .object({
    params: z.object({
      id: mongoIdSchema('user')
    }),
    body: userBaseSchema
      .extend({
        active: z.boolean().optional()
      })
      .partial()
      .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field must be provided for update'
      })
  })
  .superRefine(async ({ params, body }, ctx) => {
    if (body.email) {
      await checkUniqueEmail(body.email, ctx, params.id);
    }
    if (body.phone) {
      await checkUniquePhone(body.phone, ctx, params.id);
    }
  });

export const updateLoggedUserSchema = z
  .object({
    userId: mongoIdSchema('user'),
    body: userBaseSchema
      .omit({ role: true })
      .partial()
      .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field must be provided for update'
      })
  })
  .superRefine(async ({ userId, body }, ctx) => {
    if (body.email) {
      await checkUniqueEmail(body.email, ctx, userId);
    }
    if (body.phone) {
      await checkUniquePhone(body.phone, ctx, userId);
    }
  });

export const changeLoggedUserPasswordSchema = z
  .object({
    userId: mongoIdSchema('user'),
    body: changeUserPasswordBodySchema
  })
  .superRefine(async ({ userId, body }, ctx) => {
    const user = await UserModel.findById(userId).select('+password');
    if (!user) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'currentPassword'],
        message: 'User not found'
      });
      return;
    }

    const isCorrectPassword = await bcrypt.compare(
      body.currentPassword,
      user.password
    );
    if (!isCorrectPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'currentPassword'],
        message: 'Incorrect current password'
      });
    }
  });
