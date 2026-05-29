// ==================== 权限码定义（前后端共享） ====================

/** 所有有效权限码 */
export const ALL_PERMISSIONS = [
  'dashboard',
  'model:read', 'model:write', 'model:delete', 'model:export',
  'evaluation:read', 'evaluation:write',
  'dataset:read', 'dataset:write', 'dataset:upload',
  'system:read', 'system:write',
] as const;

export type PermissionCode = (typeof ALL_PERMISSIONS)[number];

/** 模块标识 */
export type ModuleCode = 'dashboard' | 'model' | 'evaluation' | 'dataset' | 'system';

/** 路由路径 → 模块码 */
export const ROUTE_MODULE_MAP: Record<string, ModuleCode> = {
  '/': 'dashboard',
  '/models': 'model',
  '/evaluation': 'evaluation',
  '/datasets': 'dataset',
  '/system': 'system',
};
