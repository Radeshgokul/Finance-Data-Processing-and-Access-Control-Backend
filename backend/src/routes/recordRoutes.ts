import { Router } from 'express';
import { getRecords, createRecord, updateRecord, deleteRecord } from '../controllers/recordController';
import { protect } from '../middleware/authMiddleware';
import { authorizeRoles } from '../middleware/roleMiddleware';

const router = Router();

router.use(protect);

// ANALYST and ADMIN can read records
router.get('/', authorizeRoles('ANALYST', 'ADMIN'), getRecords);

// Only ADMIN can modify records
router.post('/', authorizeRoles('ADMIN'), createRecord);
router.put('/:id', authorizeRoles('ADMIN'), updateRecord);
router.delete('/:id', authorizeRoles('ADMIN'), deleteRecord);

export default router;
