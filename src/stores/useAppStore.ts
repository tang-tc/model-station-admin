import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EnvType } from '@/lib/env';
import { ENV_CONFIG, parseAvailableEnvs } from '@/lib/env';
import { hasPermission, resolveEnvPermissions } from '@/lib/permission';
import type { UserInfo } from '@/types';

export interface LoginState {
  token: string;
  user: UserInfo;
  permissions: string[];
}

interface AppState {
  // === 侧边栏 ===
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;

  // === 认证 ===
  token: string | null;
  user: UserInfo | null;
  permissions: string[];
  isLoggedIn: () => boolean;
  login: (state: LoginState) => void;
  logout: () => void;

  // === 环境 ===
  currentEnv: EnvType;
  availableEnvs: EnvType[];
  switchEnv: (env: EnvType) => void;
  getBaseUrl: () => string;
  getEnvPermissions: () => string[];
  checkPermission: (code: string) => boolean;
}

const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // 侧边栏
      collapsed: false,
      setCollapsed: (collapsed) => set({ collapsed }),

      // 认证
      token: null,
      user: null,
      permissions: [],
      isLoggedIn: () => get().token !== null,
      login: ({ token, user, permissions }) => {
        const availableEnvs = parseAvailableEnvs(permissions);
        const currentEnv = availableEnvs.includes('prod') ? 'prod' : availableEnvs[0];
        set({ token, user, permissions, availableEnvs, currentEnv });
      },
      logout: () =>
        set({
          token: null,
          user: null,
          permissions: [],
          availableEnvs: [],
        }),

      // 环境
      currentEnv: 'prod',
      availableEnvs: [],
      switchEnv: (env) => set({ currentEnv: env }),
      getBaseUrl: () => ENV_CONFIG[get().currentEnv].baseUrl,
      getEnvPermissions: () => resolveEnvPermissions(get().permissions, get().currentEnv),
      checkPermission: (code) => {
        const envPerms = resolveEnvPermissions(get().permissions, get().currentEnv);
        return hasPermission(envPerms, code);
      },
    }),
    {
      name: 'app-store',
      partialize: (state) => ({
        token: state.token,
        user: state.user,
        permissions: state.permissions,
        currentEnv: state.currentEnv,
        availableEnvs: state.availableEnvs,
        collapsed: state.collapsed,
      }),
    },
  ),
);

export default useAppStore;
