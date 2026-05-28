import request from './request';
import type { PaginatedData, PaginationParams, SystemConfig, UserInfo } from '@/types';

export const systemKeys = {
  all: ['system'] as const,
  users: (params: PaginationParams) => [...systemKeys.all, 'users', params] as const,
  config: ['system', 'config'] as const,
};

export const systemApi = {
  // 用户
  listUsers(params: PaginationParams) {
    return request.get<PaginatedData<UserInfo>>('/system/users', { params });
  },

  updateUserRole(id: string, role: UserInfo['role']) {
    return request.patch<UserInfo>(`/system/users/${id}/role`, { role });
  },

  // 系统配置
  getConfig() {
    return request.get<SystemConfig>('/system/config');
  },

  updateConfig(data: Partial<SystemConfig>) {
    return request.patch<SystemConfig>('/system/config', data);
  },
};
