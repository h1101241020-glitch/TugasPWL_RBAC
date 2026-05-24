import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { getUserByUsername } from '../models/userModel';

export const showLogin = (req: Request, res: Response): void => {
  if (req.session?.userId) {
    res.redirect('/users');
    return;
  }
  res.render('auth/login', { title: 'Login', error: null });
};

export const login = async (req: Request, res: Response): Promise<void> => {
  const { username, password } = req.body;

  try {
    const user = await getUserByUsername(username);

    if (!user) {
      res.render('auth/login', {
        title: 'Login',
        error: 'Username atau password salah',
      });
      return;
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      res.render('auth/login', {
        title: 'Login',
        error: 'Username atau password salah',
      });
      return;
    }

    // Simpan session
    req.session.userId   = user.id;
    req.session.username = user.username;
    req.session.roleId   = user.role_id;
    req.session.roleName = user.role_name || '';

    res.redirect('/users');
  } catch (err) {
    console.error('Login error:', err);
    res.render('auth/login', {
      title: 'Login',
      error: 'Terjadi kesalahan server',
    });
  }
};

export const logout = (req: Request, res: Response): void => {
  req.session.destroy(() => {
    res.redirect('/auth/login');
  });
};
