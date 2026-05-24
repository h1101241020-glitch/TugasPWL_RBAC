import express from 'express';
import session from 'express-session';
import path from 'path';
import 'dotenv/config';

import authRoutes       from './routers/authRoutes';
import userRoutes       from './routers/userRoutes';
import roleRoutes       from './routers/roleRoutes';
import permissionRoutes from './routers/permissionRoutes';

const app = express();

// ─── View Engine ──────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// ─── Middleware ───────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(process.cwd(), 'public')));

// ─── Session ──────────────────────────────────
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'rbac_secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }, // 1 hari
  })
);

// ─── Routes ───────────────────────────────────
app.get('/', (req, res) => res.redirect('/users'));
app.use('/auth',        authRoutes);
app.use('/users',       userRoutes);
app.use('/roles',       roleRoutes);
app.use('/permissions', permissionRoutes);

// ─── 404 ──────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Halaman Tidak Ditemukan',
    code: 404,
    message: 'Halaman yang Anda cari tidak ditemukan.',
    user: (req.session as any)?.userId
      ? { username: (req.session as any).username }
      : null,
  });
});

// ─── Start ────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running → http://localhost:${PORT}`);
  console.log(`   Login default: admin / admin123`);
});

export default app;
