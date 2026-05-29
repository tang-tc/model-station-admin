/** 通用 API 响应结构 */
export interface ApiResponse<T = unknown> {
  code: number;
  data: T;
  message: string;
}

/** 分页参数 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/** 分页响应 */
export interface PaginatedData<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ==================== 用户 / 权限 ====================

export type UserRole = 'admin' | 'editor' | 'viewer';

export interface UserInfo {
  id: string;
  name: string;
  avatar?: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

// ==================== 模型管理 ====================

export type ModelStatus = 'draft' | 'training' | 'ready' | 'deployed' | 'archived';

export interface ModelInfo {
  id: string;
  name: string;
  description?: string;
  version: string;
  status: ModelStatus;
  framework: string;
  config?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  creator: string;
}

export interface ModelCreateParams {
  name: string;
  description?: string;
  framework: string;
  config?: Record<string, unknown>;
}

// ==================== 模型评测 ====================

export type EvalTaskStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface EvalTask {
  id: string;
  name: string;
  modelId: string;
  modelName: string;
  datasetId: string;
  datasetName: string;
  status: EvalTaskStatus;
  metrics: EvalMetric[];
  progress: number;
  createdAt: string;
  finishedAt?: string;
  creator: string;
}

export interface EvalMetric {
  name: string;
  value: number;
  threshold: number;
  passed: boolean;
}

export interface EvalTaskCreateParams {
  name: string;
  modelId: string;
  datasetId: string;
  metrics: string[];
}

// ==================== 数据集管理 ====================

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
}

// ==================== 系统管理 ====================

export interface SystemConfig {
  maxUploadSize: number;
  allowedFrameworks: string[];
  maxConcurrentEvals: number;
  logRetentionDays: number;
}
