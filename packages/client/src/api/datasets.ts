import request from './request';
import type { DatasetInfo, PaginatedData, PaginationParams } from '@/types';

export const datasetKeys = {
  all: ['datasets'] as const,
  list: (params: PaginationParams) => [...datasetKeys.all, 'list', params] as const,
  detail: (id: string) => [...datasetKeys.all, 'detail', id] as const,
};

export const datasetApi = {
  list(params: PaginationParams) {
    return request.get<PaginatedData<DatasetInfo>>('/datasets', { params });
  },

  detail(id: string) {
    return request.get<DatasetInfo>(`/datasets/${id}`);
  },

  create(data: FormData) {
    return request.post<DatasetInfo>('/datasets', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  delete(id: string) {
    return request.delete(`/datasets/${id}`);
  },

  download(id: string) {
    return request.get<Blob>(`/datasets/${id}/download`, {
      responseType: 'blob',
    });
  },
};
