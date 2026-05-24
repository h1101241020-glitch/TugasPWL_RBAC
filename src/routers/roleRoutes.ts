import { Router } from 'express';
import {
  listRoles,
  showCreateRole,
  storeRole,
  showEditRole,
  updateRoleHandler,
  removeRole,
  showAssignPermissions,
  assignPermission,
  revokePermission,
} from '../controllers/roleController';
import { isAuthenticated, checkPermission } from '../middleware/rbacMiddleware';

const router = Router();

router.use(isAuthenticated);

router.get('/',           checkPermission('role:view'),   listRoles);
router.get('/create',     checkPermission('role:create'), showCreateRole);
router.post('/',          checkPermission('role:create'), storeRole);
router.get('/:id/edit',   checkPermission('role:edit'),   showEditRole);
router.post('/:id/edit',  checkPermission('role:edit'),   updateRoleHandler);
router.post('/:id/delete',checkPermission('role:delete'), removeRole);

// Assign / revoke permissions to role
router.get('/:id/permissions',                              checkPermission('permission:assign'), showAssignPermissions);
router.post('/:id/permissions',                             checkPermission('permission:assign'), assignPermission);
router.post('/:id/permissions/:permissionId/revoke',        checkPermission('permission:assign'), revokePermission);

export default router;
