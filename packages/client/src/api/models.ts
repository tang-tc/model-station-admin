import request from './request';
import type { ModelCreateParams, ModelInfo, PaginatedData, PaginationParams } from '@/types';

export const modelKeys = {
  all: ['models'] as const,
  list: (params: PaginationParams) => [...modelKeys.all, 'list', params] as const,
  detail: (id: string) => [...modelKeys.all, 'detail', id] as const,
};

export const modelApi = {
  list(params: PaginationParams) {
    return request.get<PaginatedData<ModelInfo>>('/models', { params });
  },

  detail(id: string) {
    return request.get<ModelInfo>(`/models/${id}`);
  },

  create(data: ModelCreateParams) {
    return request.post<ModelInfo>('/models', data);
  },

  update(id: string, data: Partial<ModelCreateParams>) {
    return request.patch<ModelInfo>(`/models/${id}`, data);
  },

  delete(id: string) {
    return request.delete(`/models/${id}`);
  },
};
