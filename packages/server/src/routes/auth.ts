import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db/connection.js';
import { signToken } from '../middleware/auth.js';

const router = Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  // 查用户
  const user = db.prepare('SELECT id, username, password_hash FROM users WHERE username = ?')
    .get(username) as { id: number; username: string; password_hash: string } | undefined;

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    res.status(401).json({ code: 401, data: null, message: '用户名或密码错误' });
    return;
  }

  // 查角色
  const roles = db.prepare(`
    SELECT r.id, r.name, r.available_envs
    FROM roles r
    JOIN user_roles ur ON ur.role_id = r.id
    WHERE ur.user_id = ?
  `).all(user.id) as Array<{ id: number; name: string; available_envs: string }>;

  // 查权限
  const permissions = db.prepare(`
    SELECT DISTINCT p.code
    FROM permissions p
    JOIN role_permissions rp ON rp.permission_id = p.id
    JOIN user_roles ur ON ur.role_id = rp.role_id
    WHERE ur.user_id = ?
  `).all(user.id) as Array<{ code: string }>;

  // 合并可用环境
  const envSet = new Set<string>();
  for (const r of roles) {
    (JSON.parse(r.available_envs) as string[]).forEach((e) => envSet.add(e));
  }

  const permCodes = permissions.map((p) => p.code);
  const envList = [...envSet];

  const token = signToken({
    userId: user.id,
    username: user.username,
    role: roles[0]?.name ?? 'unknown',
    permissions: permCodes,
    availableEnvs: envList,
  });

  res.json({
    code: 0,
    data: {
      token,
      user: { id: String(user.id), name: user.username, role: roles[0]?.name ?? 'unknown' },
      permissions: permissions.map((p) => p.code),
      availableEnvs: [...envSet],
    },
    message: 'ok',
  });
});

export default router;
