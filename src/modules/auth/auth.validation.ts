import { z } from 'zod';
import UserModel from '../users/user.model';
import { phoneSchema } from '../../shared/validations/common.schema';

const signUpBodySchema = z
  .object({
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
    password: z.string().min(8, 'Password must be 8 characters at least'),
    passwordConfirmation: z.string().min(1, 'Password confirmation is required')
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Passwords don't match",
    path: ['passwordConfirmation']
  });

export const signUpSchema = z
  .object({
    body: signUpBodySchema
  })
  .superRefine(async ({ body }, ctx) => {
    const emailExists = await UserModel.exists({ email: body.email });
    if (emailExists) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'email'],
        message: 'Email already in use'
      });
    }

    const phoneExists = await UserModel.exists({ phone: body.phone });
    if (phoneExists) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'phone'],
        message: 'Phone already in use'
      });
    }
  });

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    password: z.string().min(8, 'Password must be 8 characters at least')
  })
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z
      .string()
      .min(1, 'Email is required')
      .trim()
      .toLowerCase()
      .email('Invalid email address')
  })
});

export const verifyResetCodeSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    resetCode: z
      .string()
      .trim()
      .min(1, 'Reset code is required')
      .length(6, 'Reset code must be 6 digits')
      .regex(/^\d+$/, 'Reset code must contain only digits')
  })
});

export const resetPasswordSchema = z.object({
  body: z
    .object({
      email: z.string().trim().toLowerCase().email('Invalid email address'),
      newPassword: z.string().min(8, 'Password must be 8 characters at least'),
      passwordConfirmation: z
        .string()
        .min(1, 'Password confirmation is required')
    })
    .refine((data) => data.newPassword === data.passwordConfirmation, {
      message: "Passwords don't match",
      path: ['passwordConfirmation']
    })
});
