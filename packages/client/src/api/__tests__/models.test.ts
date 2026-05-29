import { describe, it, expect } from 'vitest';
import { modelKeys } from '../models';
import type { PaginationParams } from '@/types';

const defaultParams: PaginationParams = { page: 1, pageSize: 20 };

describe('modelKeys', () => {
  it('generates list key with params', () => {
    const key = modelKeys.list(defaultParams);
    expect(key).toEqual(['models', 'list', defaultParams]);
  });

  it('generates detail key with id', () => {
    const key = modelKeys.detail('123');
    expect(key).toEqual(['models', 'detail', '123']);
  });

  it('different params produce different list keys for cache isolation', () => {
    const key1 = modelKeys.list({ page: 1, pageSize: 20 });
    const key2 = modelKeys.list({ page: 2, pageSize: 20 });
    expect(key1).not.toEqual(key2);
  });
});
