import { z } from 'zod';

export const registerBodySchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(32)
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may only contain letters, numbers, dots, underscores, and hyphens')
    .transform((v) => v.toLowerCase()),
  email: z
    .string()
    .trim()
    .email('Valid email address is required')
    .transform((v) => v.toLowerCase()),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  role: z.enum(['STUDENT', 'INSTRUCTOR']).default('STUDENT'),
  languagePreference: z.enum(['en', 'my']).optional(),
});

export const loginBodySchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, 'Username or email is required')
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1, 'Password is required'),
});

export const updatePreferencesBodySchema = z.object({
  languagePreference: z.enum(['en', 'my']).optional(),
  themePreference: z.enum(['light', 'dark']).optional(),
});

export const updateProfileBodySchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  bio: z.string().trim().max(500).optional().nullable(),
  languagePreference: z.enum(['en', 'my']).optional(),
  themePreference: z.enum(['light', 'dark']).optional(),
});

export const changePasswordBodySchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(100),
});

export const forgotPasswordBodySchema = z.object({
  email: z
    .string()
    .trim()
    .email('Valid email address is required')
    .transform((v) => v.toLowerCase()),
});

export const resetPasswordBodySchema = z.object({
  token: z.string().trim().min(16, 'Invalid reset token'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters').max(100),
});

export const verifyEmailBodySchema = z.object({
  token: z.string().trim().min(16, 'Invalid verification token'),
});

export type RegisterInput = z.infer<typeof registerBodySchema>;
export type LoginInput = z.infer<typeof loginBodySchema>;
export type UpdatePreferencesInput = z.infer<typeof updatePreferencesBodySchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileBodySchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordBodySchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordBodySchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordBodySchema>;
export type VerifyEmailInput = z.infer<typeof verifyEmailBodySchema>;
