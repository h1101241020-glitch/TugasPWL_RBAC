import { Response } from 'express';
import { AuthRequest } from '../middleware/rbacMiddleware';
import {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
} from '../models/roleModel';
import {
  getAllPermissions,
  getPermissionsByRole,
  assignPermissionToRole,
  revokePermissionFromRole,
} from '../models/permissionModel';

export const listRoles = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const roles = await getAllRoles();
    res.render('roles/list', {
      title: 'Manajemen Role',
      roles,
      user: req.user,
      success: req.query.success || null,
    });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

export const showCreateRole = (req: AuthRequest, res: Response): void => {
  res.render('roles/create', { title: 'Tambah Role', user: req.user, error: null });
};

export const storeRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    await createRole({ name, description });
    res.redirect('/roles?success=Role berhasil ditambahkan');
  } catch (err: any) {
    res.render('roles/create', {
      title: 'Tambah Role',
      user: req.user,
      error: err.code === 'ER_DUP_ENTRY' ? 'Nama role sudah ada' : 'Gagal menyimpan role',
    });
  }
};

export const showEditRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const role = await getRoleById(parseInt(req.params.id));
    if (!role) { res.status(404).send('Role tidak ditemukan'); return; }
    res.render('roles/edit', { title: 'Edit Role', role, user: req.user, error: null });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

export const updateRoleHandler = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;
    await updateRole(parseInt(req.params.id), { name, description });
    res.redirect('/roles?success=Role berhasil diupdate');
  } catch (err) {
    const role = await getRoleById(parseInt(req.params.id));
    res.render('roles/edit', { title: 'Edit Role', role, user: req.user, error: 'Gagal update role' });
  }
};

export const removeRole = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await deleteRole(parseInt(req.params.id));
    res.redirect('/roles?success=Role berhasil dihapus');
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

export const showAssignPermissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const roleId = parseInt(req.params.id);
    const role = await getRoleById(roleId);
    const allPermissions = await getAllPermissions();
    const rolePermissions = await getPermissionsByRole(roleId);
    const assignedIds = rolePermissions.map(p => p.permission_id);

    res.render('roles/permissions', {
      title: `Assign Permission – ${role?.name}`,
      role,
      allPermissions,
      assignedIds,
      user: req.user,
      success: req.query.success || null,
    });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

export const assignPermission = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const roleId = parseInt(req.params.id);
    const { permission_id } = req.body;
    await assignPermissionToRole(roleId, parseInt(permission_id));
    res.redirect(`/roles/${roleId}/permissions?success=Permission berhasil ditambahkan`);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

export const revokePermission = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const roleId = parseInt(req.params.id);
    const permissionId = parseInt(req.params.permissionId);
    await revokePermissionFromRole(roleId, permissionId);
    res.redirect(`/roles/${roleId}/permissions?success=Permission berhasil dicabut`);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};
