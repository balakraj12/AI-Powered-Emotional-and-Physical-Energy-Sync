import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { protect } from '../middlewares/auth.middleware';
import { validate, schemas } from '../middlewares/validation.middleware';
import { authLimiter, resetLimiter, generalLimiter } from '../middlewares/rateLimiter.middleware';

const router = Router();

// Apply general limiter on all auth endpoints as baseline protection
router.use(generalLimiter);

// 1. Register Endpoint
router.post(
  '/register',
  authLimiter,
  validate(schemas.register),
  AuthController.register
);

// 2. Login Endpoint
router.post(
  '/login',
  authLimiter,
  validate(schemas.login),
  AuthController.login
);

// 3. Logout Endpoint
router.post(
  '/logout',
  protect,
  AuthController.logout
);

// 4. Refresh Token Endpoint
router.post(
  '/refresh-token',
  AuthController.refreshToken
);

// 5. Forgot Password
router.post(
  '/forgot-password',
  resetLimiter,
  validate(schemas.forgotPassword),
  AuthController.forgotPassword
);

// 6. Reset Password
router.post(
  '/reset-password',
  resetLimiter,
  validate(schemas.resetPassword),
  AuthController.resetPassword
);

// 7. Change Password (requires authentication)
router.post(
  '/change-password',
  protect,
  validate(schemas.changePassword),
  AuthController.changePassword
);

// 8. Update Profile (requires authentication)
router.put(
  '/profile',
  protect,
  validate(schemas.updateProfile),
  AuthController.updateProfile
);

// 9. Sync Activity Stats (requires authentication)
router.post(
  '/sync-activity',
  protect,
  AuthController.syncActivity
);

// 10. Get Current Authenticated User profile details
router.get(
  '/me',
  protect,
  AuthController.getMe
);

export default router;
