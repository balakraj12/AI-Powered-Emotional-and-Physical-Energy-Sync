import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export class AuthController {
  // REGISTER
  static async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { username, email, password } = req.body;
      const data = await AuthService.register(username, email, password);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        ...data,
      });
    } catch (error) {
      next(error);
    }
  }

  // LOGIN
  static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body;
      const data = await AuthService.login(email, password);

      res.status(200).json({
        success: true,
        message: 'Logged in successfully',
        ...data,
      });
    } catch (error) {
      // Return 401 for invalid credentials explicitly
      const err = error as any;
      if (err.message === 'Invalid credentials') {
        res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
        return;
      }
      next(error);
    }
  }

  // LOGOUT
  static async logout(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(400).json({ success: false, message: 'User context is missing' });
        return;
      }

      await AuthService.logout(userId);

      res.status(200).json({
        success: true,
        message: 'Logged out successfully from session',
      });
    } catch (error) {
      next(error);
    }
  }

  // REFRESH TOKEN
  static async refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        res.status(400).json({ success: false, message: 'Refresh token is required' });
        return;
      }

      const data = await AuthService.refreshToken(refreshToken);

      res.status(200).json({
        success: true,
        message: 'Tokens refreshed successfully',
        ...data,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      });
    }
  }

  // FORGOT PASSWORD
  static async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;
      const result = await AuthService.forgotPassword(email);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      if (error.message.includes('No user found')) {
        res.status(404).json({ success: false, message: error.message });
        return;
      }
      next(error);
    }
  }

  // RESET PASSWORD
  static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, password } = req.body;
      if (!token) {
        res.status(400).json({ success: false, message: 'Reset token is required' });
        return;
      }

      const result = await AuthService.resetPassword(token, password);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ success: false, message: error.message });
    }
  }

  // CHANGE PASSWORD (AUTHENTICATED)
  static async changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Not authorized' });
        return;
      }

      const { currentPassword, newPassword } = req.body;
      const result = await AuthService.changePassword(userId, currentPassword, newPassword);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error: any) {
      if (error.message === 'Incorrect current password') {
        res.status(400).json({ success: false, message: error.message });
        return;
      }
      next(error);
    }
  }

  // UPDATE PROFILE (AUTHENTICATED)
  static async updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Not authorized' });
        return;
      }

      const { username, bio, avatarUrl } = req.body;
      const result = await AuthService.updateProfile(userId, { username, bio, avatarUrl });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        ...result,
      });
    } catch (error: any) {
      if (error.message === 'Username is already taken') {
        res.status(409).json({ success: false, message: error.message });
        return;
      }
      next(error);
    }
  }

  // SYNC ACTIVITY SECURE ENDPOINT
  static async syncActivity(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Not authorized' });
        return;
      }

      const { additionalMinutes } = req.body;
      const minutes = Number(additionalMinutes) || 0;

      const result = await AuthService.syncActivity(userId, minutes);

      res.status(200).json({
        success: true,
        message: 'Activity synchronized with cloud database',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  // GET ME
  static async getMe(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Not authorized' });
        return;
      }

      const user = await AuthService.getUserById(userId);

      res.status(200).json({
        success: true,
        user,
      });
    } catch (error) {
      next(error);
    }
  }
}
