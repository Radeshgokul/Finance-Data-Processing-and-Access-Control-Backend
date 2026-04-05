import { Router } from 'express';
import { getUsers, updateUserRole, updateUserStatus } from '../controllers/userController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();

router.use(protect);
router.use(authorizeRoles('ADMIN')); // Only Admins can manage users

router.get('/', getUsers);
router.put('/:id/role', updateUserRole);
router.put('/:id/status', updateUserStatus);

export default router;
