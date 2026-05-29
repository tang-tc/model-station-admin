/**
 * 权限检查引擎。
 *
 * 规则：
 * - `code = 'model'`      → 模块级：进入路由 / 菜单可见
 * - `code = 'model:write'` → 操作级：按钮显隐 / 功能可用
 * - `code = '_any'`       → 仅需登录，不做权限检查
 */
export function hasPermission(permissions: string[], code: string): boolean {
  if (code === '_any') return true;
  return permissions.includes(code);
}
