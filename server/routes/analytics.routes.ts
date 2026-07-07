import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { protect } from '../middlewares/auth.middleware';
import { validate, schemas } from '../middlewares/validation.middleware';

const router = Router();

router.use(protect);

router.get('/advanced', AnalyticsController.getAdvancedAnalytics);
router.get('/', AnalyticsController.list);
router.post('/', validate(schemas.upsertDailyLog), AnalyticsController.upsert);
router.delete('/:date', AnalyticsController.delete);

export default router;
