import pool from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface User extends RowDataPacket {
  id: number;
  username: string;
  email: string;
  password: string;
  role_id: number;
  role_name?: string;
  created_at: Date;
}

export const getAllUsers = async (): Promise<User[]> => {
  const [rows] = await pool.query<User[]>(`
    SELECT u.id, u.username, u.email, u.role_id, u.created_at, r.name AS role_name
    FROM users u
    LEFT JOIN roles r ON u.role_id = r.id
    ORDER BY u.created_at DESC
  `);
  return rows;
};

export const getUserById = async (id: number): Promise<User | null> => {
  const [rows] = await pool.query<User[]>(
    `SELECT u.*, r.name AS role_name FROM users u
     LEFT JOIN roles r ON u.role_id = r.id WHERE u.id = ?`,
    [id]
  );
  return rows[0] || null;
};

export const getUserByUsername = async (username: string): Promise<User | null> => {
  const [rows] = await pool.query<User[]>(
    'SELECT * FROM users WHERE username = ?',
    [username]
  );
  return rows[0] || null;
};

export const createUser = async (data: {
  username: string;
  email: string;
  password: string;
  role_id: number;
}): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO users (username, email, password, role_id) VALUES (?, ?, ?, ?)',
    [data.username, data.email, data.password, data.role_id]
  );
  return result;
};

export const updateUser = async (
  id: number,
  data: { username: string; email: string; role_id: number }
): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE users SET username = ?, email = ?, role_id = ? WHERE id = ?',
    [data.username, data.email, data.role_id, id]
  );
  return result;
};

export const deleteUser = async (id: number): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM users WHERE id = ?',
    [id]
  );
  return result;
};
