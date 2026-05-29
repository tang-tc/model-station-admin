import useAppStore from '@/stores/useAppStore';
import type { EnvType } from '@/lib/env';

/**
 * 命令式权限 hook。
 *
 * ```tsx
 * const { hasPermission, currentEnv, switchEnv } = usePermission();
 * if (hasPermission('mdl:write')) { ... }
 * ```
 */
export function usePermission() {
  const currentEnv = useAppStore((s) => s.currentEnv);
  const availableEnvs = useAppStore((s) => s.availableEnvs);
  const switchEnv = useAppStore((s) => s.switchEnv);
  const checkPermission = useAppStore((s) => s.checkPermission);

  const canSwitchEnv = availableEnvs.length > 1;

  return {
    /** 检查当前环境下是否拥有指定权限码 */
    hasPermission: (code: string) => checkPermission(code),
    /** 当前环境 */
    currentEnv,
    /** 可选环境列表 */
    availableEnvs,
    /** 是否有多个环境可切换 */
    canSwitchEnv,
    /** 切换环境 */
    switchEnv: (env: EnvType) => switchEnv(env),
  };
}
