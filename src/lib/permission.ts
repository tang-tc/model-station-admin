import type { EnvType } from './env';
import { getEnvPermissions } from './env';

/**
 * 权限检查引擎。
 *
 * 规则：
 * - `code = 'mdl'`      → 当前环境有该模块基础权限即可
 * - `code = 'mdl:write'` → 当前环境有 mdl 权限 + 操作级 write 细粒度权限
 * - `code = '_any'`     → 仅需登录，不做权限检查
 */

/**
 * 检查用户是否拥有指定权限。
 * @param permissions  后端返回的完整权限列表（含 test 前缀）
 * @param envPermissions 当前环境解析后的权限列表
 * @param code         需要的权限码
 */
export function hasPermission(envPermissions: string[], code: string): boolean {
  if (code === '_any') return true;

  // 操作级权限: "mdl:write"
  if (code.includes(':')) {
    const [moduleCode, action] = code.split(':') as [string, string];
    return (
      envPermissions.includes(`${moduleCode}:${action}`) || envPermissions.includes(moduleCode)
    );
  }

  // 模块级权限: "mdl"
  return envPermissions.includes(code);
}

/**
 * 从用户完整权限列表中，按当前环境解析可用的权限码。
 * 供 store 调用。
 */
export function resolveEnvPermissions(permissions: string[], env: EnvType): string[] {
  return getEnvPermissions(permissions, env);
}
