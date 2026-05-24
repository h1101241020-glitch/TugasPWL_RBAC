import pool from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Role extends RowDataPacket {
  id: number;
  name: string;
  description: string;
  created_at: Date;
  permission_count?: number;
}

export const getAllRoles = async (): Promise<Role[]> => {
  const [rows] = await pool.query<Role[]>(`
    SELECT r.*, COUNT(rp.permission_id) AS permission_count
    FROM roles r
    LEFT JOIN role_permissions rp ON r.id = rp.role_id
    GROUP BY r.id
    ORDER BY r.created_at ASC
  `);
  return rows;
};

export const getRoleById = async (id: number): Promise<Role | null> => {
  const [rows] = await pool.query<Role[]>(
    'SELECT * FROM roles WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

export const createRole = async (data: {
  name: string;
  description: string;
}): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO roles (name, description) VALUES (?, ?)',
    [data.name, data.description]
  );
  return result;
};

export const updateRole = async (
  id: number,
  data: { name: string; description: string }
): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'UPDATE roles SET name = ?, description = ? WHERE id = ?',
    [data.name, data.description, id]
  );
  return result;
};

export const deleteRole = async (id: number): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM roles WHERE id = ?',
    [id]
  );
  return result;
};
