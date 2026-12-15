import { RoleName } from '@prisma/client';
import { Router } from 'express';
import { studentController } from '../controllers/student.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

const router = Router();

router.use(authenticate, authorize(RoleName.STUDENT, RoleName.ADMIN));

router.get('/dashboard', studentController.getDashboard);

export default router;
