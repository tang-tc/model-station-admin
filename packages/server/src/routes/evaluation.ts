import { Router } from 'express';
import { randomUUID } from 'node:crypto';
import db from '../db/connection.js';
import { authMiddleware } from '../middleware/auth.js';
import { requirePermission } from '../middleware/permission.js';

const router = Router();
router.use(authMiddleware);

router.get('/', requirePermission('evaluation:read'), (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize) || 20));
  const env = (req.headers['x-env'] as string) || 'prod';

  const count = db.prepare('SELECT COUNT(*) as c FROM evaluations WHERE env = ?')
    .get(env) as { c: number };
  const list = db.prepare(
    'SELECT * FROM evaluations WHERE env = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
  ).all(env, pageSize, (page - 1) * pageSize);

  res.json({ code: 0, data: { list, total: count.c, page, pageSize }, message: 'ok' });
});

router.get('/:id', requirePermission('evaluation:read'), (req, res) => {
  const task = db.prepare('SELECT * FROM evaluations WHERE id = ?').get(req.params.id);
  if (!task) {
    res.status(404).json({ code: 404, data: null, message: '评测任务不存在' });
    return;
  }
  res.json({ code: 0, data: task, message: 'ok' });
});

router.post('/', requirePermission('evaluation:write'), (req, res) => {
  const env = (req.headers['x-env'] as string) || 'prod';
  const id = randomUUID();
  const { name, modelId, datasetId } = req.body;

  db.prepare(`
    INSERT INTO evaluations (id, name, model_id, dataset_id, creator, env)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, name, modelId, datasetId, req.user!.username, env);

  const created = db.prepare('SELECT * FROM evaluations WHERE id = ?').get(id);
  res.status(201).json({ code: 0, data: created, message: '创建成功' });
});

router.post('/:id/cancel', requirePermission('evaluation:write'), (req, res) => {
  db.prepare('UPDATE evaluations SET status = ? WHERE id = ?').run('failed', req.params.id);
  res.json({ code: 0, data: null, message: '已取消' });
});

router.post('/:id/rerun', requirePermission('evaluation:write'), (req, res) => {
  const existing = db.prepare('SELECT * FROM evaluations WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ code: 404, data: null, message: '任务不存在' });
    return;
  }
  db.prepare('UPDATE evaluations SET status = ?, progress = 0, finished_at = NULL WHERE id = ?')
    .run('running', req.params.id);
  res.json({ code: 0, data: null, message: '已重新运行' });
});

export default router;
