import { Router } from 'express';
import { TaskController } from '../controllers/task.controller';
import { protect } from '../middlewares/auth.middleware';
import { validate, schemas } from '../middlewares/validation.middleware';

const router = Router();

// Secure all task routes
router.use(protect);

router.get('/', TaskController.list);
router.get('/:id', TaskController.getById);
router.post('/', validate(schemas.createTask), TaskController.create);
router.put('/:id', validate(schemas.updateTask), TaskController.update);
router.delete('/:id', TaskController.delete);

export default router;
