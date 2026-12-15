import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimit';
import { uploadImage } from '../middleware/upload';
import { validateRequest } from '../middleware/validate';
import {
  changePasswordBodySchema,
  forgotPasswordBodySchema,
  loginBodySchema,
  registerBodySchema,
  resetPasswordBodySchema,
  updatePreferencesBodySchema,
  updateProfileBodySchema,
  verifyEmailBodySchema,
} from '../validators/auth.validator';

const router = Router();

router.post(
  '/register',
  authRateLimiter,
  validateRequest({ body: registerBodySchema }),
  authController.register,
);

router.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: loginBodySchema }),
  authController.login,
);

router.post('/refresh', authRateLimiter, authController.refresh);
router.post('/logout', authController.logout);

router.post(
  '/forgot-password',
  authRateLimiter,
  validateRequest({ body: forgotPasswordBodySchema }),
  authController.forgotPassword,
);

router.post(
  '/reset-password',
  authRateLimiter,
  validateRequest({ body: resetPasswordBodySchema }),
  authController.resetPassword,
);

router.post(
  '/verify-email',
  authRateLimiter,
  validateRequest({ body: verifyEmailBodySchema }),
  authController.verifyEmail,
);

router.post('/resend-verification', authenticate, authController.resendVerification);

router.get('/me', authenticate, authController.me);

router.patch(
  '/preferences',
  authenticate,
  validateRequest({ body: updatePreferencesBodySchema }),
  authController.updatePreferences,
);

router.patch(
  '/profile',
  authenticate,
  validateRequest({ body: updateProfileBodySchema }),
  authController.updateProfile,
);

router.post(
  '/avatar',
  authenticate,
  uploadImage.single('avatar'),
  authController.uploadAvatar,
);

router.patch(
  '/password',
  authenticate,
  validateRequest({ body: changePasswordBodySchema }),
  authController.changePassword,
);

export default router;
