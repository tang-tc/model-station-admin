import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import db from '../db/connection.js';
import { authMiddleware } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permission.js';

const router = Router();

// 所有模型路由需要登录
router.use(authMiddleware);

// GET /api/models
router.get('/', requirePermission('model:read'), (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20));
  const env = (req.headers['x-env'] as string) || 'prod';

  const count = db.prepare('SELECT COUNT(*) as c FROM models WHERE env = ?')
    .get(env) as { c: number };
  const list = db.prepare(
    'SELECT * FROM models WHERE env = ? ORDER BY updated_at DESC LIMIT ? OFFSET ?'
  ).all(env, pageSize, (page - 1) * pageSize);

  res.json({
    code: 0,
    data: { list, total: count.c, page, pageSize },
    message: 'ok',
  });
});

// GET /api/models/:id
router.get('/:id', requirePermission('model:read'), (req, res) => {
  const model = db.prepare('SELECT * FROM models WHERE id = ?').get(req.params.id);
  if (!model) {
    res.status(404).json({ code: 404, data: null, message: '模型不存在' });
    return;
  }
  res.json({ code: 0, data: model, message: 'ok' });
});

// POST /api/models
router.post('/', requirePermission('model:write'), (req, res) => {
  const env = (req.headers['x-env'] as string) || 'prod';
  const id = randomUUID();
  const { name, description, framework, config } = req.body;

  db.prepare(`
    INSERT INTO models (id, name, description, framework, creator, env, config)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, description ?? null, framework ?? 'PyTorch',
    req.user!.username, env, config ? JSON.stringify(config) : null);

  const created = db.prepare('SELECT * FROM models WHERE id = ?').get(id);
  res.status(201).json({ code: 0, data: created, message: '创建成功' });
});

// PATCH /api/models/:id
router.patch('/:id', requirePermission('model:write'), (req, res) => {
  const existing = db.prepare('SELECT * FROM models WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ code: 404, data: null, message: '模型不存在' });
    return;
  }

  const { name, description, version, status, framework, params, progress } = req.body;
  db.prepare(`
    UPDATE models SET
      name = COALESCE(?, name),
      description = COALESCE(?, description),
      version = COALESCE(?, version),
      status = COALESCE(?, status),
      framework = COALESCE(?, framework),
      params = COALESCE(?, params),
      progress = COALESCE(?, progress),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(name ?? null, description ?? null, version ?? null, status ?? null,
    framework ?? null, params ?? null, progress ?? null, req.params.id);

  const updated = db.prepare('SELECT * FROM models WHERE id = ?').get(req.params.id);
  res.json({ code: 0, data: updated, message: '更新成功' });
});

// DELETE /api/models/:id
router.delete('/:id', requirePermission('model:delete'), (req, res) => {
  const existing = db.prepare('SELECT * FROM models WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ code: 404, data: null, message: '模型不存在' });
    return;
  }
  db.prepare('DELETE FROM models WHERE id = ?').run(req.params.id);
  res.json({ code: 0, data: null, message: '删除成功' });
});

export default router;
