import db from './connection.js';
import bcrypt from 'bcryptjs';

export function initDatabase() {
  // ==================== 建表 ====================

  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      available_envs TEXT NOT NULL DEFAULT '["prod"]'
    );

    CREATE TABLE IF NOT EXISTS permissions (
      id   INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS role_permissions (
      role_id       INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      permission_id INTEGER NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
      PRIMARY KEY (role_id, permission_id)
    );

    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      username      TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_roles (
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role_id INTEGER NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
      PRIMARY KEY (user_id, role_id)
    );

    -- 业务表：模型
    CREATE TABLE IF NOT EXISTS models (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      description TEXT,
      version     TEXT NOT NULL DEFAULT 'v0.1.0',
      status      TEXT NOT NULL DEFAULT 'draft',
      framework   TEXT NOT NULL DEFAULT 'PyTorch',
      params      TEXT,
      progress    INTEGER DEFAULT 0,
      creator     TEXT NOT NULL,
      env         TEXT NOT NULL CHECK(env IN ('test','prod')),
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 业务表：评测任务
    CREATE TABLE IF NOT EXISTS evaluations (
      id          TEXT PRIMARY KEY,
      name        TEXT NOT NULL,
      model_id    TEXT NOT NULL REFERENCES models(id) ON DELETE CASCADE,
      dataset_id  TEXT NOT NULL,
      status      TEXT NOT NULL DEFAULT 'pending',
      progress    INTEGER DEFAULT 0,
      creator     TEXT NOT NULL,
      env         TEXT NOT NULL CHECK(env IN ('test','prod')),
      created_at  TEXT NOT NULL DEFAULT (datetime('now')),
      finished_at TEXT
    );

    -- 业务表：数据集
    CREATE TABLE IF NOT EXISTS datasets (
      id           TEXT PRIMARY KEY,
      name         TEXT NOT NULL,
      description  TEXT,
      format       TEXT NOT NULL DEFAULT 'jsonl',
      size         INTEGER DEFAULT 0,
      record_count INTEGER DEFAULT 0,
      status       TEXT NOT NULL DEFAULT 'ready',
      tags         TEXT DEFAULT '[]',
      creator      TEXT NOT NULL,
      env          TEXT NOT NULL CHECK(env IN ('test','prod')),
      created_at   TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- 业务表：系统配置
    CREATE TABLE IF NOT EXISTS system_config (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // ==================== 种子数据（幂等） ====================

  const permCount = db.prepare('SELECT COUNT(*) as c FROM permissions').get() as { c: number };
  if (permCount.c === 0) {
    seed();
  }
}

function seed() {
  const perms = [
    'dashboard',
    'model:read', 'model:write', 'model:delete', 'model:export',
    'evaluation:read', 'evaluation:write',
    'dataset:read', 'dataset:write', 'dataset:upload',
    'system:read', 'system:write',
  ];

  const insertPerm = db.prepare('INSERT INTO permissions (code) VALUES (?)');
  for (const p of perms) insertPerm.run(p);

  // 角色
  const insertRole = db.prepare('INSERT INTO roles (name, available_envs) VALUES (?, ?)');
  insertRole.run('admin', '["prod","test"]');
  insertRole.run('developer', '["test"]');
  insertRole.run('operator', '["prod"]');

  // 角色权限关联
  const insertRP = db.prepare('INSERT INTO role_permissions (role_id, permission_id) VALUES (?, ?)');
  const allPermIds = db.prepare('SELECT id, code FROM permissions').all() as Array<{ id: number; code: string }>;
  const permMap = Object.fromEntries(allPermIds.map((p) => [p.code, p.id]));

  // admin → 全部权限
  for (const pid of Object.values(permMap)) insertRP.run(1, pid);

  // developer → 读写，无删除/导出/系统管理
  ['dashboard', 'model:read', 'model:write', 'evaluation:read', 'evaluation:write',
    'dataset:read', 'dataset:write', 'dataset:upload', 'system:read']
    .forEach((c) => insertRP.run(2, permMap[c]));

  // operator → 只读 + 数据集管理 + 系统读
  ['dashboard', 'model:read', 'evaluation:read', 'dataset:read', 'dataset:write',
    'dataset:upload', 'system:read']
    .forEach((c) => insertRP.run(3, permMap[c]));

  // 用户
  const insertUser = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)');
  const hash = bcrypt.hashSync('123456', 10);
  insertUser.run('admin', hash);
  insertUser.run('developer', hash);
  insertUser.run('operator', hash);

  // 用户角色关联
  const insertUR = db.prepare('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)');
  insertUR.run(1, 1); // admin   → admin role
  insertUR.run(2, 2); // developer → developer role
  insertUR.run(3, 3); // operator  → operator role

  // 种子数据：模型
  const insertModel = db.prepare(`
    INSERT INTO models (id, name, version, status, framework, params, progress, creator, env)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertModel.run('m1', 'GPT-4o-Mini', 'v2.3.0', 'deployed', 'PyTorch', '1.8B', 100, 'admin', 'prod');
  insertModel.run('m2', 'CLIP-ViT-L', 'v1.0.0', 'ready', 'TensorFlow', '430M', 100, 'developer', 'prod');
  insertModel.run('m3', 'BERT-Chinese', 'v3.1.2', 'training', 'PyTorch', '330M', 65, 'admin', 'prod');
  insertModel.run('m4', 'GPT-4o-Mini-Exp', 'v2.4.0-beta', 'training', 'PyTorch', '1.8B', 42, 'admin', 'test');
  insertModel.run('m5', 'LLaMA-Factory', 'v0.1.0', 'draft', 'PyTorch', '7.0B', 0, 'developer', 'test');

  // 种子数据：数据集
  const insertDataset = db.prepare(`
    INSERT INTO datasets (id, name, format, size, record_count, status, tags, creator, env)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertDataset.run('d1', 'ImageNet-1K', 'parquet', 150_000_000_000, 1_281_167, 'ready', '["image","classification"]', 'admin', 'prod');
  insertDataset.run('d2', 'COCO-2017', 'jsonl', 25_000_000_000, 118_287, 'ready', '["image","detection"]', 'admin', 'prod');
  insertDataset.run('d3', 'Custom-Test', 'csv', 500_000_000, 10_000, 'uploading', '["text"]', 'developer', 'test');

  // 种子数据：系统配置
  const insertConfig = db.prepare('INSERT INTO system_config (key, value) VALUES (?, ?)');
  insertConfig.run('maxUploadSize', String(1024 * 1024 * 1024)); // 1GB
  insertConfig.run('allowedFrameworks', JSON.stringify(['PyTorch', 'TensorFlow', 'JAX', 'ONNX']));
  insertConfig.run('maxConcurrentEvals', '5');
  insertConfig.run('logRetentionDays', '90');

  console.log('[DB] Seed data inserted.');
}
