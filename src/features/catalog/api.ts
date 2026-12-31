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
  root: Category | null;
  parent: Category | null;
  children: Category[];
  /** Root or first-level category used for the sidebar heading. */
  section: Category;
  /** Whether the selected category is a leaf suitable for creating a listing. */
  isLeaf: boolean;
};

/** Resolve the selected category within the three-level Divar category tree. */
export function locateCategory(categories: Category[], id: string): CategoryLocation | null {
  for (const root of categories) {
    if (root._id === id) {
      return { selected: root, root, parent: null, children: root.subCategories, section: root, isLeaf: root.subCategories.length === 0 };
    }
    for (const child of root.subCategories) {
      if (child._id === id) {
        return {
          selected: child,
          root,
          parent: root,
          children: child.subCategories,
          section: child,
          isLeaf: child.subCategories.length === 0,
        };
      }
      for (const grandChild of child.subCategories) {
        if (grandChild._id === id) {
          return {
            selected: grandChild,
            root,
            parent: child,
            children: grandChild.subCategories,
            section: child,
            isLeaf: grandChild.subCategories.length === 0,
          };
        }
      }
    }
  }
  return null;
}
