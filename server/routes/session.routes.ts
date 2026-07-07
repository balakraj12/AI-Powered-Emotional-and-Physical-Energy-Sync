import { Router } from 'express';
import { SessionController } from '../controllers/session.controller';
import { protect } from '../middlewares/auth.middleware';
import { validate, schemas } from '../middlewares/validation.middleware';

const router = Router();

router.use(protect);

router.get('/', SessionController.list);
router.get('/:id', SessionController.getById);
router.post('/', validate(schemas.createSession), SessionController.create);
router.put('/:id', validate(schemas.updateSession), SessionController.update);
router.delete('/:id', SessionController.delete);

export default router;
