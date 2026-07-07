import { Response, NextFunction } from 'express';
import { SessionService } from '../services/session.service';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';

export class SessionController {
  static async list(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const filters = {
        rating: req.query.rating !== undefined ? parseInt(req.query.rating as string, 10) : undefined,
        emotionBefore: req.query.emotionBefore as string,
        emotionAfter: req.query.emotionAfter as string,
        minDuration: req.query.minDuration !== undefined ? parseInt(req.query.minDuration as string, 10) : undefined,
        maxDuration: req.query.maxDuration !== undefined ? parseInt(req.query.maxDuration as string, 10) : undefined,
        search: req.query.search as string,
      };

      const pagination = {
        page: parseInt(req.query.page as string, 10) || 1,
        limit: parseInt(req.query.limit as string, 10) || 10,
      };

      const sort = {
        sortBy: (req.query.sortBy as string) || 'createdAt',
        sortOrder: ((req.query.sortOrder as string)?.toLowerCase() as 'asc' | 'desc') || 'desc',
      };

      const result = await SessionService.listSessions(userId, filters, pagination, sort);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const session = await SessionService.getSession(id, userId);
      res.status(200).json({
        success: true,
        session,
      });
    } catch (error) {
      next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const result = await SessionService.createSession(userId, req.body);
      res.status(201).json({
        success: true,
        message: 'Sync session logged successfully',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      const session = await SessionService.updateSession(id, userId, req.body);
      res.status(200).json({
        success: true,
        message: 'Session logs updated successfully',
        session,
      });
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      const { id } = req.params;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Unauthorized' });
        return;
      }

      await SessionService.deleteSession(id, userId);
      res.status(200).json({
        success: true,
        message: 'Session logs purged successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}
