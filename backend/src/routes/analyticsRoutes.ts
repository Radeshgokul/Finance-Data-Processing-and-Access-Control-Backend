import { Router } from 'express';
import { getDashboardSummary } from '../controllers/analyticsController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();

router.use(protect);

// ANALYST and ADMIN can see analytics
router.get('/summary', authorizeRoles('ANALYST', 'ADMIN'), getDashboardSummary);

export default router;
