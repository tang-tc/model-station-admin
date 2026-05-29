// ==================== 环境 ====================

export type EnvType = 'test' | 'prod';

export interface EnvConfig {
  baseUrl: string;
  label: string;
}

export const ENV_CONFIG: Record<EnvType, EnvConfig> = {
  test: {
    baseUrl: 'https://test-api.example.com/api',
    label: '测试环境',
  },
  prod: {
    baseUrl: 'https://api.example.com/api',
    label: '正式环境',
  },
};

// ==================== 权限码（大厂语义化标准） ====================

/**
 * 权限码命名规范：<模块>:<操作>
 *
 *   dashboard                       仪表盘
 *   model:read    model:write       模型-读 / 模型-读写
 *   model:delete  model:export       模型-删除 / 模型-导出
 *   evaluation:read  evaluation:write  评测-读 / 评测-创建
 *   dataset:read  dataset:write     数据集-读 / 数据集-管理
 *   dataset:upload                   数据集-上传
 *   system:read   system:write      系统-读 / 系统-管理
 */

export type PermissionCode =
  | 'dashboard'
  | 'model:read' | 'model:write' | 'model:delete' | 'model:export'
  | 'evaluation:read' | 'evaluation:write'
  | 'dataset:read' | 'dataset:write' | 'dataset:upload'
  | 'system:read' | 'system:write';

/** 模块标识（路由守卫 / 菜单过滤使用） */
export type ModuleCode = 'dashboard' | 'model' | 'evaluation' | 'dataset' | 'system';

/** 路由路径 → 模块码 */
export const ROUTE_MODULE_MAP: Record<string, ModuleCode> = {
  '/': 'dashboard',
  '/models': 'model',
  '/evaluation': 'evaluation',
  '/datasets': 'dataset',
  '/system': 'system',
};
