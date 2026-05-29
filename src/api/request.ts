import axios, { type AxiosError, type InternalAxiosRequestConfig, type AxiosResponse } from 'axios';
import type { ApiResponse } from '@/types';
import useAppStore from '@/stores/useAppStore';

const request = axios.create({
  timeout: 30_000,
});

// 请求拦截器：动态 baseUrl + token + env header
request.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const { token, getBaseUrl, currentEnv } = useAppStore.getState();

  config.baseURL = getBaseUrl();

  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // 注入环境上下文，后端二次校验
  config.headers['X-Env'] = currentEnv;

  return config;
});

// 响应拦截器：解包 ApiResponse
request.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const body = response.data;
    if (body.code !== 0) {
      return Promise.reject(new Error(body.message || '请求失败'));
    }
    return body.data as unknown as AxiosResponse;
  },
  (error: AxiosError<ApiResponse>) => {
    if (error.response?.status === 401) {
      useAppStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data ?? error);
  },
);

export default request;
