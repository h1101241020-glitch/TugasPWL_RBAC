import { Request, Response, NextFunction } from 'express';
import pool from '../config/database';
import { RowDataPacket } from 'mysql2';

// Extend Express session type
declare module 'express-session' {
  interface SessionData {
    userId?: number;
    username?: string;
    roleId?: number;
    roleName?: string;
  }
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
    username: string;
    role_id: number;
    role_name: string;
  };
}

// ─────────────────────────────────────────────
// Middleware: pastikan user sudah login
// ─────────────────────────────────────────────
export const isAuthenticated = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (req.session?.userId) {
    req.user = {
      id: req.session.userId,
      username: req.session.username || '',
      role_id: req.session.roleId || 0,
      role_name: req.session.roleName || '',
    };
    next();
  } else {
    res.redirect('/auth/login');
  }
};

// ─────────────────────────────────────────────
// Middleware: cek permission spesifik
// ─────────────────────────────────────────────
export const checkPermission = (requiredPermission: string) => {
  return async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).redirect('/auth/login');
      return;
    }

    try {
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT p.name
         FROM users u
         JOIN roles r        ON u.role_id      = r.id
         JOIN role_permissions rp ON r.id      = rp.role_id
         JOIN permissions p  ON rp.permission_id = p.id
         WHERE u.id = ?`,
        [userId]
      );

      const permissions = rows.map((row) => row.name as string);

      if (permissions.includes(requiredPermission)) {
        next();
      } else {
        res.status(403).render('error', {
          title: 'Akses Ditolak',
          code: 403,
          message: `Anda tidak memiliki permission: "${requiredPermission}"`,
          user: req.user,
        });
      }
    } catch (err) {
      console.error('RBAC Middleware Error:', err);
      res.status(500).send('Internal Server Error');
    }
  };
};
