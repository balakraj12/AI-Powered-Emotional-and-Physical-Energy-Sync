import { Response, NextFunction } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export class AnalyticsController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const logs = await AnalyticsService.getLogs(userId);

      res.status(200).json({
        success: true,
        logs,
      });
    } catch (error) {
      next(error);
    }
  }

  static async upsert(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const log = await AnalyticsService.upsertLog(userId, req.body);
      res.status(200).json({
        success: true,
        message: 'Daily biometric log recorded successfully',
        log,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const { date } = req.params;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      await AnalyticsService.deleteLog(userId, date);
      res.status(200).json({
        success: true,
        message: `Biometric log for date "${date}" cleared successfully`,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getAdvancedAnalytics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const analytics = await AnalyticsService.getAdvancedAnalytics(userId);
      res.status(200).json({
        success: true,
        analytics,
      });
    } catch (error) {
      next(error);
    }
  }
}
