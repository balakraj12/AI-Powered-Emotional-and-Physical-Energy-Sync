import { Response, NextFunction } from 'express';
import { PreferenceService } from '../services/preference.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export class PreferenceController {
  static async get(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const preferences = await PreferenceService.getPreferences(userId);
      res.status(200).json({
        success: true,
        preferences,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const preferences = await PreferenceService.updatePreferences(userId, req.body);
      res.status(200).json({
        success: true,
        message: 'Calibration thresholds and controls updated successfully',
        preferences,
      });
    } catch (error) {
      next(error);
    }
  }
}
