import express from 'express';
import cors from 'cors';
import { initDatabase } from './db/schema.js';
import authRoutes from './routes/auth.js';
import modelRoutes from './routes/models.js';
import evalRoutes from './routes/evaluation.js';
import datasetRoutes from './routes/datasets.js';
import systemRoutes from './routes/system.js';

// 初始化数据库
initDatabase();

const app = express();

app.use(cors());
app.use(express.json());

// 路由挂载
app.use('/api/auth', authRoutes);
app.use('/api/models', modelRoutes);
app.use('/api/evaluation', evalRoutes);
app.use('/api/datasets', datasetRoutes);
app.use('/api/system', systemRoutes);

// 健康检查
app.get('/api/health', (_req, res) => {
  res.json({ code: 0, data: { status: 'ok' }, message: '' });
});

export default app;
