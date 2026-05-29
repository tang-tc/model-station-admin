import request from './request';
import type { EvalTask, EvalTaskCreateParams, PaginatedData, PaginationParams } from '@/types';

export const evalKeys = {
  all: ['evaluation'] as const,
  list: (params: PaginationParams) => [...evalKeys.all, 'list', params] as const,
  detail: (id: string) => [...evalKeys.all, 'detail', id] as const,
};

export const evalApi = {
  list(params: PaginationParams) {
    return request.get<PaginatedData<EvalTask>>('/evaluation', { params });
  },

  detail(id: string) {
    return request.get<EvalTask>(`/evaluation/${id}`);
  },

  create(data: EvalTaskCreateParams) {
    return request.post<EvalTask>('/evaluation', data);
  },

  cancel(id: string) {
    return request.post(`/evaluation/${id}/cancel`);
  },

  rerun(id: string) {
    return request.post<EvalTask>(`/evaluation/${id}/rerun`);
  },

  getMetrics(id: string) {
    return request.get<EvalTask['metrics']>(`/evaluation/${id}/metrics`);
  },
};
