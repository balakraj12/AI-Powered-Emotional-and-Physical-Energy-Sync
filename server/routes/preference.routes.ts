import { Router } from 'express';
import { PreferenceController } from '../controllers/preference.controller';
import { protect } from '../middlewares/auth.middleware';
import { validate, schemas } from '../middlewares/validation.middleware';

const router = Router();

router.use(protect);

router.get('/', PreferenceController.get);
router.put('/', validate(schemas.updatePreference), PreferenceController.update);

export default router;
