// ==================== 环境 ====================

export type EnvType = 'test' | 'prod';

export interface EnvConfig {
  baseUrl: string;
  label: string;
}

/** 环境配置映射 — 按实际情况替换真实 API 地址 */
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

// ==================== 业务模块三字码 ====================

/** 模块三字码 */
export type ModuleCode = 'mdl' | 'eva' | 'dst' | 'sys' | 'dsb';

/** 模块 → 权限码映射（带 env 前缀） */
export const MODULE_CODES: Record<string, ModuleCode> = {
  dashboard: 'dsb',
  models: 'mdl',
  evaluation: 'eva',
  datasets: 'dst',
  system: 'sys',
};

// ==================== 权限 ====================

/** 从权限列表中解析可用环境 */
export function parseAvailableEnvs(permissions: string[]): EnvType[] {
  const envs: EnvType[] = [];
  // 任意三字码 → prod 可用
  if (permissions.some((p) => /^[a-z]{3}$/.test(p))) envs.push('prod');
  // 任意 test + 三字码 → test 可用
  if (permissions.some((p) => /^test[a-z]{3}$/.test(p))) envs.push('test');
  return envs;
}

/** 取某个环境下的有效权限码（已剥离 test 前缀） */
export function getEnvPermissions(permissions: string[], env: EnvType): string[] {
  if (env === 'prod') {
    return permissions.filter((p) => /^[a-z]{3}$/.test(p));
  }
  return permissions.filter((p) => p.startsWith('test') && p.length === 7).map((p) => p.slice(4));
}

/** 取当前环境下默认模块码 */
export function getEnvModuleCode(moduleCode: ModuleCode, env: EnvType): string {
  return env === 'test' ? `test${moduleCode}` : moduleCode;
}
