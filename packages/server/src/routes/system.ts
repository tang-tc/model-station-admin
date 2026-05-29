import { Router } from 'express';
import db from '../db/connection.js';
import { authMiddleware } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permission.js';

const router = Router();
router.use(authMiddleware);

// GET /api/system/users
router.get('/users', requirePermission('system:read'), (req, res) => {
  const users = db.prepare(`
    SELECT u.id, u.username, r.name as role, u.created_at
    FROM users u
    JOIN user_roles ur ON ur.user_id = u.id
    JOIN roles r ON r.id = ur.role_id
    ORDER BY u.id
  `).all();

  res.json({ code: 0, data: users, message: 'ok' });
});

// PATCH /api/system/users/:id/role
router.patch('/users/:id/role', requirePermission('system:write'), (req, res) => {
  const { role } = req.body;
  const roleRow = db.prepare('SELECT id FROM roles WHERE name = ?').get(role) as
    { id: number } | undefined;

  if (!roleRow) {
    res.status(400).json({ code: 400, data: null, message: '无效的角色' });
    return;
  }

  db.prepare('DELETE FROM user_roles WHERE user_id = ?').run(req.params.id);
  db.prepare('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)')
    .run(req.params.id, roleRow.id);

  res.json({ code: 0, data: null, message: '角色更新成功' });
});

// GET /api/system/config
router.get('/config', requirePermission('system:read'), (req, res) => {
  const rows = db.prepare('SELECT key, value FROM system_config').all() as
    Array<{ key: string; value: string }>;

  const config: Record<string, unknown> = {};
  for (const r of rows) {
    try { config[r.key] = JSON.parse(r.value); } catch { config[r.key] = r.value; }
  }

  res.json({ code: 0, data: config, message: 'ok' });
});

// PATCH /api/system/config
router.patch('/config', requirePermission('system:write'), (req, res) => {
  const update = db.prepare('INSERT OR REPLACE INTO system_config (key, value) VALUES (?, ?)');
  for (const [key, value] of Object.entries(req.body)) {
    update.run(key, typeof value === 'string' ? value : JSON.stringify(value));
  }
  res.json({ code: 0, data: null, message: '配置更新成功' });
});

export default router;
