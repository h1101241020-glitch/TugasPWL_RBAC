import { Router } from 'express';
import {
  listPermissions,
  showCreatePermission,
  storePermission,
  removePermission,
} from '../controllers/permissionController';
import { isAuthenticated, checkPermission } from '../middleware/rbacMiddleware';

const router = Router();

router.use(isAuthenticated);

router.get('/',            checkPermission('permission:view'),   listPermissions);
router.get('/create',      checkPermission('permission:create'), showCreatePermission);
router.post('/',           checkPermission('permission:create'), storePermission);
router.post('/:id/delete', checkPermission('permission:delete'), removePermission);

export default router;
