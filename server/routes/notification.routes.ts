import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { protect } from '../middlewares/auth.middleware';
import { validate, schemas } from '../middlewares/validation.middleware';

const router = Router();

router.use(protect);

router.get('/', NotificationController.list);
router.get('/:id', NotificationController.getById);
router.post('/', validate(schemas.createNotification), NotificationController.create);
router.put('/mark-all-read', NotificationController.markAllAsRead);
router.put('/:id', validate(schemas.updateNotification), NotificationController.update);
router.delete('/:id', NotificationController.delete);

export default router;
