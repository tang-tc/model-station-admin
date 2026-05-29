import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import db from '../db/connection.js';
import { authMiddleware } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permission.js';

const router = Router();
router.use(authMiddleware);

router.get('/', requirePermission('dataset:read'), (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20));
  const env = (req.headers['x-env'] as string) || 'prod';

  const count = db.prepare('SELECT COUNT(*) as c FROM datasets WHERE env = ?')
    .get(env) as { c: number };
  const list = db.prepare(
    'SELECT * FROM datasets WHERE env = ? ORDER BY updated_at DESC LIMIT ? OFFSET ?'
  ).all(env, pageSize, (page - 1) * pageSize);

  // 解析 tags JSON
  const parsed = (list as Array<Record<string, unknown>>).map((row) => ({
    ...row,
    tags: JSON.parse((row.tags as string) || '[]'),
  }));

  res.json({ code: 0, data: { list: parsed, total: count.c, page, pageSize }, message: 'ok' });
});

router.post('/', requirePermission('dataset:write'), (req, res) => {
  const env = (req.headers['x-env'] as string) || 'prod';
  const id = randomUUID();
  const { name, description, format, tags } = req.body;

  db.prepare(`
    INSERT INTO datasets (id, name, description, format, tags, creator, env)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, description ?? null, format ?? 'jsonl',
    JSON.stringify(tags ?? []), req.user!.username, env);

  const created = db.prepare('SELECT * FROM datasets WHERE id = ?').get(id) as Record<string, unknown>;
  res.status(201).json({
    code: 0,
    data: { ...created, tags: JSON.parse((created.tags as string) || '[]') },
    message: '创建成功',
  });
});

router.delete('/:id', requirePermission('dataset:write'), (req, res) => {
  const existing = db.prepare('SELECT * FROM datasets WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ code: 404, data: null, message: '数据集不存在' });
    return;
  }
  db.prepare('DELETE FROM datasets WHERE id = ?').run(req.params.id);
  res.json({ code: 0, data: null, message: '删除成功' });
});

export default router;
