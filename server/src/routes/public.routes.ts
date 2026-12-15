import { Router } from 'express';
import { publicController } from '../controllers/public.controller';

const router = Router();

router.get('/landing', publicController.landingOverview);

export default router;
