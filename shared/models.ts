// ==================== 业务模型类型（前后端共享） ====================

export type EnvType = 'test' | 'prod';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: string;
    name: string;
    role: string;
  };
  permissions: string[];
  availableEnvs: EnvType[];
}

// --- 模型管理 ---

export type ModelStatus = 'draft' | 'training' | 'ready' | 'deployed' | 'archived';

export interface ModelInfo {
  id: string;
  name: string;
  description?: string;
  version: string;
  status: ModelStatus;
  framework: string;
  params?: string;
  progress?: number;
  config?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  creator: string;
  env: EnvType;
}

// --- 模型评测 ---

export type EvalTaskStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface EvalTask {
  id: string;
  name: string;
  modelId: string;
  datasetId: string;
  status: EvalTaskStatus;
  metrics: Array<{ name: string; value: number; threshold: number; passed: boolean }>;
  progress: number;
  createdAt: string;
  finishedAt?: string;
  creator: string;
  env: EnvType;
}

// --- 数据集 ---

export type DatasetFormat = 'jsonl' | 'csv' | 'parquet' | 'txt';
export type DatasetStatus = 'uploading' | 'ready' | 'processing' | 'error';

export interface DatasetInfo {
  id: string;
  name: string;
  description?: string;
  format: DatasetFormat;
  size: number;
  recordCount: number;
  status: DatasetStatus;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  creator: string;
  env: EnvType;
}

// --- 系统 ---

export interface UserInfo {
  id: string;
  username: string;
  role: string;
  createdAt: string;
}

export interface SystemConfig {
  maxUploadSize: number;
  allowedFrameworks: string[];
  maxConcurrentEvals: number;
  logRetentionDays: number;
}
