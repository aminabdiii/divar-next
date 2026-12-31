'use client';

import { useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import type { Category } from '@/types/api';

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

export function flattenSubCategories(categories: Category[]): Category[] {
  return categories.flatMap((category) => [
    category,
    ...flattenSubCategories(category.subCategories ?? []),
  ]);
}

export function findCategoryInTree(categories: Category[], id: string): Category | null {
  for (const category of categories) {
    if (category._id === id) return category;
    const child = findCategoryInTree(category.subCategories ?? [], id);
    if (child) return child;
  }
  return null;
}

export type CategoryLocation = {
  selected: Category;
  root: Category;
  parent: Category | null;
  /** Categories from the root down to (but excluding) the selected category. */
  ancestors: Category[];
  /** Full root-to-selected path, at any tree depth. */
  path: Category[];
  children: Category[];
  /** The selected category, kept as an alias for sidebar/heading consumers. */
  section: Category;
  /** Whether the selected category is a leaf suitable for creating a listing. */
  isLeaf: boolean;
};

function findCategoryPath(categories: Category[], id: string, trail: Category[] = []): Category[] | null {
  for (const category of categories) {
    const nextTrail = [...trail, category];
    if (category._id === id) return nextTrail;
    const nested = findCategoryPath(category.subCategories ?? [], id, nextTrail);
    if (nested) return nested;
  }
  return null;
}

/** Resolve the selected category and its full path in the category tree (supports arbitrary depth). */
export function locateCategory(categories: Category[], id: string): CategoryLocation | null {
  const path = findCategoryPath(categories, id);
  if (!path?.length) return null;
  const selected = path[path.length - 1];
  const root = path[0];
  const parent = path.length > 1 ? path[path.length - 2] : null;
  const children = selected.subCategories ?? [];
  return {
    selected,
    root,
    parent,
    ancestors: path.slice(0, -1),
    path,
    children,
    section: selected,
    isLeaf: children.length === 0,
  };
}
