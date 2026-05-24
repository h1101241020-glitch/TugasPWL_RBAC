# 🔐 RBAC System – Bun.js + TypeScript + EJS + TailwindCSS + MySQL2

Implementasi lengkap **Role-Based Access Control (RBAC)** menggunakan stack modern.

---

## 🗂️ Struktur Folder

```
rbac-project/
├── .env                          # Konfigurasi environment
├── package.json
├── tsconfig.json
├── tailwind.config.js
├── database.sql                  # ⬅️ Jalankan ini dulu di MySQL!
└── src/
    ├── index.ts                  # Entry point
    ├── input.css                 # TailwindCSS input
    ├── config/
    │   └── database.ts           # Koneksi MySQL pool
    ├── middleware/
    │   └── rbacMiddleware.ts     # isAuthenticated + checkPermission
    ├── models/
    │   ├── userModel.ts
    │   ├── roleModel.ts
    │   └── permissionModel.ts
    ├── controllers/
    │   ├── authController.ts     # Login / Logout
    │   ├── userController.ts
    │   ├── roleController.ts
    │   └── permissionController.ts
    ├── routers/
    │   ├── authRoutes.ts
    │   ├── userRoutes.ts
    │   ├── roleRoutes.ts
    │   └── permissionRoutes.ts
    └── views/
        ├── auth/
        │   └── login.ejs
        ├── layouts/
        │   ├── main.ejs          # Layout utama
        │   ├── header.ejs
        │   ├── sidebar.ejs
        │   ├── footer.ejs
        │   └── alert.ejs
        ├── users/
        │   ├── list.ejs
        │   ├── create.ejs
        │   └── edit.ejs
        ├── roles/
        │   ├── list.ejs
        │   ├── create.ejs
        │   ├── edit.ejs
        │   └── permissions.ejs  # Assign/revoke permission ke role
        ├── permissions/
        │   ├── list.ejs
        │   └── create.ejs
        └── error.ejs
```

---

## ⚡ Cara Menjalankan

### 1. Setup Database

```bash
mysql -u root -p < database.sql
```

### 2. Install Dependencies

```bash
bun install
```

### 3. Konfigurasi `.env`

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=       # Isi password MySQL Anda
DB_NAME=rbac_db
PORT=3000
SESSION_SECRET=rbac_super_secret_key_2024
```

### 4. Jalankan Server

```bash
bun run dev
# atau
bun run src/index.ts
```

Buka browser: **http://localhost:3000**

Login default: **admin** / **admin123**

---

## 🧠 Konsep RBAC

```
User ──── role_id ──→ Role ──── role_permissions ──→ Permission
```

| Komponen        | Fungsi                                      |
|-----------------|---------------------------------------------|
| **User**        | Memiliki satu role                          |
| **Role**        | Kumpulan permission (admin, editor, viewer) |
| **Permission**  | Operasi spesifik (user:create, role:delete) |
| **role_permissions** | Relasi many-to-many: role ↔ permission |

### Alur RBAC:
1. User login → session disimpan (`userId`, `roleId`, dll)
2. Request masuk → `isAuthenticated` cek session
3. `checkPermission('user:delete')` dijalankan
4. Query DB: ambil semua permission dari role user
5. Jika permission ada → lanjut `next()`
6. Jika tidak → `403 Forbidden`

---

## 🔑 Data Default (Seed)

### Roles & Permissions:
| Role   | Permissions                              |
|--------|------------------------------------------|
| admin  | Semua permission (12 total)              |
| editor | user:view, user:create, role:view, permission:view |
| viewer | user:view, role:view, permission:view    |

### User Default:
| Username | Password  | Role  |
|----------|-----------|-------|
| admin    | admin123  | admin |

---

## 🛣️ Daftar Routes

### Auth
| Method | URL            | Keterangan        |
|--------|----------------|-------------------|
| GET    | /auth/login    | Halaman login     |
| POST   | /auth/login    | Proses login      |
| GET    | /auth/logout   | Logout            |

### Users (butuh login + permission)
| Method | URL               | Permission    |
|--------|-------------------|---------------|
| GET    | /users            | user:view     |
| GET    | /users/create     | user:create   |
| POST   | /users            | user:create   |
| GET    | /users/:id/edit   | user:edit     |
| POST   | /users/:id/edit   | user:edit     |
| POST   | /users/:id/delete | user:delete   |

### Roles
| Method | URL                                        | Permission        |
|--------|--------------------------------------------|-------------------|
| GET    | /roles                                     | role:view         |
| GET    | /roles/create                              | role:create       |
| POST   | /roles                                     | role:create       |
| GET    | /roles/:id/edit                            | role:edit         |
| POST   | /roles/:id/edit                            | role:edit         |
| POST   | /roles/:id/delete                          | role:delete       |
| GET    | /roles/:id/permissions                     | permission:assign |
| POST   | /roles/:id/permissions                     | permission:assign |
| POST   | /roles/:id/permissions/:permId/revoke      | permission:assign |

### Permissions
| Method | URL                    | Permission         |
|--------|------------------------|--------------------|
| GET    | /permissions           | permission:view    |
| GET    | /permissions/create    | permission:create  |
| POST   | /permissions           | permission:create  |
| POST   | /permissions/:id/delete| permission:delete  |

---

## 🔧 Tech Stack

- **Runtime**: Bun.js
- **Language**: TypeScript
- **Framework**: Express.js
- **Template**: EJS
- **Styling**: TailwindCSS (CDN untuk dev)
- **Database**: MySQL2 (connection pool)
- **Auth**: express-session + bcryptjs
- **Types**: @types/express, @types/node, dll

---

## 📌 Catatan Pengembangan

- Password di-hash dengan bcryptjs (cost factor 10)
- Session disimpan in-memory (untuk production gunakan `connect-redis` atau `express-mysql-session`)
- TailwindCSS menggunakan CDN untuk development; untuk production jalankan:
  ```bash
  npx tailwindcss -i ./src/input.css -o ./public/css/tailwind.css --minify
  ```
  lalu ganti CDN script di views dengan `<link rel="stylesheet" href="/css/tailwind.css"/>`
