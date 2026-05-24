import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../middleware/rbacMiddleware';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from '../models/userModel';
import { getAllRoles } from '../models/roleModel';

export const listUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await getAllUsers();
    res.render('users/list', {
      title: 'Manajemen User',
      users,
      user: req.user,
      success: req.query.success || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

export const showCreateUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const roles = await getAllRoles();
    res.render('users/create', { title: 'Tambah User', roles, user: req.user, error: null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

export const storeUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { username, email, password, role_id } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    await createUser({ username, email, password: hashed, role_id: parseInt(role_id) });
    res.redirect('/users?success=User berhasil ditambahkan');
  } catch (err: any) {
    const roles = await getAllRoles();
    res.render('users/create', {
      title: 'Tambah User',
      roles,
      user: req.user,
      error: err.code === 'ER_DUP_ENTRY' ? 'Username atau email sudah digunakan' : 'Gagal menyimpan user',
    });
  }
};

export const showEditUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userEdit = await getUserById(parseInt(req.params.id));
    const roles = await getAllRoles();
    if (!userEdit) { res.status(404).send('User tidak ditemukan'); return; }
    res.render('users/edit', { title: 'Edit User', userEdit, roles, user: req.user, error: null });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

export const updateUserHandler = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { username, email, role_id } = req.body;
    await updateUser(parseInt(req.params.id), { username, email, role_id: parseInt(role_id) });
    res.redirect('/users?success=User berhasil diupdate');
  } catch (err: any) {
    const userEdit = await getUserById(parseInt(req.params.id));
    const roles = await getAllRoles();
    res.render('users/edit', {
      title: 'Edit User',
      userEdit,
      roles,
      user: req.user,
      error: 'Gagal mengupdate user',
    });
  }
};

export const removeUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Jangan hapus diri sendiri
    if (parseInt(req.params.id) === req.user?.id) {
      res.redirect('/users?error=Tidak bisa menghapus akun sendiri');
      return;
    }
    await deleteUser(parseInt(req.params.id));
    res.redirect('/users?success=User berhasil dihapus');
  } catch (err) {
    res.status(500).send('Server Error');
  }
};
