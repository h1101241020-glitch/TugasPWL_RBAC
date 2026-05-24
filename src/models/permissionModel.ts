import pool from '../config/database';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Permission extends RowDataPacket {
  id: number;
  name: string;
  resource: string;
  action: string;
  description: string;
}

export interface RolePermission extends RowDataPacket {
  permission_id: number;
  permission_name: string;
  resource: string;
  action: string;
}

export const getAllPermissions = async (): Promise<Permission[]> => {
  const [rows] = await pool.query<Permission[]>(
    'SELECT * FROM permissions ORDER BY resource, action'
  );
  return rows;
};

export const getPermissionById = async (id: number): Promise<Permission | null> => {
  const [rows] = await pool.query<Permission[]>(
    'SELECT * FROM permissions WHERE id = ?',
    [id]
  );
  return rows[0] || null;
};

export const getPermissionsByRole = async (roleId: number): Promise<RolePermission[]> => {
  const [rows] = await pool.query<RolePermission[]>(`
    SELECT p.id AS permission_id, p.name AS permission_name, p.resource, p.action
    FROM permissions p
    JOIN role_permissions rp ON p.id = rp.permission_id
    WHERE rp.role_id = ?
  `, [roleId]);
  return rows;
};

export const createPermission = async (data: {
  name: string;
  resource: string;
  action: string;
  description: string;
}): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO permissions (name, resource, action, description) VALUES (?, ?, ?, ?)',
    [data.name, data.resource, data.action, data.description]
  );
  return result;
};

export const deletePermission = async (id: number): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM permissions WHERE id = ?',
    [id]
  );
  return result;
};

export const assignPermissionToRole = async (
  roleId: number,
  permissionId: number
): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES (?, ?)',
    [roleId, permissionId]
  );
  return result;
};

export const revokePermissionFromRole = async (
  roleId: number,
  permissionId: number
): Promise<ResultSetHeader> => {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM role_permissions WHERE role_id = ? AND permission_id = ?',
    [roleId, permissionId]
  );
  return result;
};
