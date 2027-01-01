'use client';

import { useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import type { Category } from '@/types/api';

export {
  categoryHasChildren,
  findCategoryInTree,
  findCategoryPath,
  flattenSubCategories,
  getCategoryRoots,
  locateCategory,
  type CategoryLocation,
} from '@/features/catalog/tree';

export const catalogKeys = {
  roots: ['catalog', 'roots'] as const,
  children: ['catalog', 'children'] as const,
};

export function getCategories() {
  return apiFetch<{ categories: Category[] }>('/v1/category');
}

export function getSubCategories() {
  return apiFetch<{ categories: Category[] }>('/v1/category/sub');
}

export function useCategories() {
  return useQuery({
    queryKey: catalogKeys.roots,
    queryFn: getCategories,
    select: (data) => data.categories,
    staleTime: 5 * 60_000,
  });
}

export function useSubCategories() {
  return useQuery({
    queryKey: catalogKeys.children,
    queryFn: getSubCategories,
    select: (data) => data.categories,
    staleTime: 5 * 60_000,
  });
}
