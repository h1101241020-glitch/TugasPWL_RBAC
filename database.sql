-- ============================================
-- RBAC Database Schema
-- Jalankan file ini di MySQL sebelum memulai
-- ============================================

CREATE DATABASE IF NOT EXISTS rbac_db;
USE rbac_db;

-- Tabel roles
CREATE TABLE IF NOT EXISTS roles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(50) UNIQUE NOT NULL,
  description VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabel permissions
CREATE TABLE IF NOT EXISTS permissions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) UNIQUE NOT NULL,
  resource VARCHAR(50) NOT NULL,
  action VARCHAR(20) NOT NULL,
  description VARCHAR(255)
);

-- Tabel users
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
);

-- Tabel role_permissions (relasi many-to-many)
CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INT NOT NULL,
  permission_id INT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- ============================================
-- SEED DATA
-- ============================================

-- Roles
INSERT INTO roles (name, description) VALUES
  ('admin',  'Administrator dengan akses penuh'),
  ('editor', 'Editor dengan akses buat & lihat'),
  ('viewer', 'Viewer hanya bisa melihat data')
ON DUPLICATE KEY UPDATE name = name;

-- Permissions
INSERT INTO permissions (name, resource, action, description) VALUES
  ('user:view',        'users',       'view',   'Lihat daftar user'),
  ('user:create',      'users',       'create', 'Buat user baru'),
  ('user:edit',        'users',       'edit',   'Edit data user'),
  ('user:delete',      'users',       'delete', 'Hapus user'),
  ('role:view',        'roles',       'view',   'Lihat daftar role'),
  ('role:create',      'roles',       'create', 'Buat role baru'),
  ('role:edit',        'roles',       'edit',   'Edit role'),
  ('role:delete',      'roles',       'delete', 'Hapus role'),
  ('permission:view',  'permissions', 'view',   'Lihat daftar permission'),
  ('permission:create','permissions', 'create', 'Buat permission baru'),
  ('permission:assign','permissions', 'assign', 'Assign permission ke role'),
  ('permission:delete','permissions', 'delete', 'Hapus permission')
ON DUPLICATE KEY UPDATE name = name;

-- Admin: semua permission (1-12)
INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

-- Editor: user:view, user:create, role:view, permission:view
INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES
  (2, 1), (2, 2), (2, 5), (2, 9);

-- Viewer: user:view, role:view, permission:view
INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES
  (3, 1), (3, 5), (3, 9);

-- Default admin user (password: admin123)
INSERT INTO users (username, email, password, role_id) VALUES
  ('admin', 'admin@rbac.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1)
ON DUPLICATE KEY UPDATE username = username;
