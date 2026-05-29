import type { ReactNode } from 'react';
import { usePermission } from '@/hooks/usePermission';

interface PermissionProps {
  /** 需要的权限码，如 'mdl' 或 'mdl:write' */
  code: string;
  /** 权限通过时渲染的内容 */
  children: ReactNode;
  /** 权限拒绝时的降级内容（默认不渲染） */
  fallback?: ReactNode;
}

/**
 * 声明式权限控制组件。
 *
 * ```tsx
 * <Permission code="mdl:delete" fallback={<span>无权限</span>}>
 *   <Button danger>删除</Button>
 * </Permission>
 * ```
 */
export function Permission({ code, children, fallback = null }: PermissionProps) {
  const { hasPermission } = usePermission();
  return hasPermission(code) ? <>{children}</> : <>{fallback}</>;
}
