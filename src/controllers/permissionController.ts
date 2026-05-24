import { Response } from 'express';
import { AuthRequest } from '../middleware/rbacMiddleware';
import {
  getAllPermissions,
  createPermission,
  deletePermission,
} from '../models/permissionModel';

export const listPermissions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const permissions = await getAllPermissions();
    res.render('permissions/list', {
      title: 'Manajemen Permission',
      permissions,
      user: req.user,
      success: req.query.success || null,
    });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

export const showCreatePermission = (req: AuthRequest, res: Response): void => {
  res.render('permissions/create', {
    title: 'Tambah Permission',
    user: req.user,
    error: null,
  });
};

export const storePermission = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, resource, action, description } = req.body;
    await createPermission({ name, resource, action, description });
    res.redirect('/permissions?success=Permission berhasil ditambahkan');
  } catch (err: any) {
    res.render('permissions/create', {
      title: 'Tambah Permission',
      user: req.user,
      error: err.code === 'ER_DUP_ENTRY' ? 'Nama permission sudah ada' : 'Gagal menyimpan permission',
    });
  }
};

export const removePermission = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    await deletePermission(parseInt(req.params.id));
    res.redirect('/permissions?success=Permission berhasil dihapus');
  } catch (err) {
    res.status(500).send('Server Error');
  }
};
