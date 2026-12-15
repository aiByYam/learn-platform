import type { Request, Response } from 'express';
import {
  REFRESH_COOKIE_NAME,
  clearAuthCookies,
  setAuthCookies,
} from '../config/cookies';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';
import { verifyRefreshToken } from '../utils/jwt';
import { sendSuccess } from '../utils/response';
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdatePreferencesInput,
  UpdateProfileInput,
  VerifyEmailInput,
} from '../validators/auth.validator';

export const authController = {
  register: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.register(req.body as RegisterInput);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(
      res,
      {
        user: result.user,
        ...(result.devVerificationToken
          ? { devVerificationToken: result.devVerificationToken }
          : {}),
      },
      201,
      'Account created successfully',
    );
  }),

  login: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.login(req.body as LoginInput);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(res, { user: result.user }, 200, 'Signed in successfully');
  }),

  refresh: asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const result = await authService.refresh(refreshToken);
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(res, { user: result.user }, 200);
  }),

  logout: asyncHandler(async (req: Request, res: Response) => {
    let userId = req.user?.id;
    if (!userId) {
      const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
      if (refreshToken) {
        try {
          userId = verifyRefreshToken(refreshToken).sub;
        } catch {
          // Ignore invalid/expired refresh cookie on logout
        }
      }
    }
    await authService.logout(userId);
    clearAuthCookies(res);
    sendSuccess(res, { loggedOut: true }, 200, 'Signed out successfully');
  }),

  me: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.getMe(req.user!.id);
    sendSuccess(res, { user });
  }),

  updatePreferences: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.updatePreferences(
      req.user!.id,
      req.body as UpdatePreferencesInput,
    );
    sendSuccess(res, { user });
  }),

  updateProfile: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.updateProfile(
      req.user!.id,
      req.body as UpdateProfileInput,
    );
    sendSuccess(res, { user }, 200, 'Profile updated');
  }),

  uploadAvatar: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.updateAvatar(req.user!.id, req.file);
    sendSuccess(res, { user }, 200, 'Avatar updated');
  }),

  changePassword: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.changePassword(
      req.user!.id,
      req.body as ChangePasswordInput,
    );
    setAuthCookies(res, result.accessToken, result.refreshToken);
    sendSuccess(res, { user: result.user }, 200, 'Password changed successfully');
  }),

  forgotPassword: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.forgotPassword(req.body as ForgotPasswordInput);
    sendSuccess(
      res,
      result,
      200,
      'If an account with that email exists, password reset instructions have been issued.',
    );
  }),

  resetPassword: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.resetPassword(req.body as ResetPasswordInput);
    sendSuccess(res, result, 200, 'Password has been reset successfully');
  }),

  resendVerification: asyncHandler(async (req: Request, res: Response) => {
    const result = await authService.resendVerification(req.user!.id);
    sendSuccess(res, result, 200);
  }),

  verifyEmail: asyncHandler(async (req: Request, res: Response) => {
    const user = await authService.verifyEmail(req.body as VerifyEmailInput);
    sendSuccess(res, { user }, 200, 'Email verified successfully');
  }),
};
