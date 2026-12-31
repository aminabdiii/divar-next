'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import type {
  Article,
  ArticlesList,
  SupportCategory,
  SupportCategoryWithArticles,
} from '@/types/api';

export const supportKeys = {
  tree: ['support', 'tree'] as const,
  categories: ['support', 'categories'] as const,
  articles: (query: { page?: number; limit?: number; s?: string }) =>
    ['support', 'articles', query] as const,
  article: (id: string) => ['support', 'article', id] as const,
  categoryArticles: (categoryId: string) =>
    ['support', 'category-articles', categoryId] as const,
};

export function getSupportTree() {
  return apiFetch<{ categories: SupportCategoryWithArticles[] }>('/v1/support/category-articles');
}

export function getSupportCategories() {
  return apiFetch<{ categories: SupportCategory[] }>('/v1/support/categories');
}

export function getSupportArticle(id: string) {
  return apiFetch<{ article: Article }>(`/v1/support/articles/${encodeURIComponent(id)}`);
}

export function getSupportCategoryArticles(categoryId: string) {
  return apiFetch<ArticlesList>(
    `/v1/support/categories/${encodeURIComponent(categoryId)}/articles`,
  );
}

export function searchSupportArticles(query: { page?: number; limit?: number; s?: string }) {
  return apiFetch<ArticlesList>('/v1/support/articles/search', { query: { ...query } });
}

export function listSupportArticles(query: { page?: number; limit?: number; s?: string }) {
  return apiFetch<ArticlesList>('/v1/support/articles', { query: { ...query } });
}

export function useSupportTree() {
  return useQuery({
    queryKey: supportKeys.tree,
    queryFn: getSupportTree,
    select: (data) => data.categories,
    staleTime: 60_000,
  });
}

export function useSupportCategories() {
  return useQuery({
    queryKey: supportKeys.categories,
    queryFn: getSupportCategories,
    select: (data) => data.categories,
    staleTime: 60_000,
  });
}

export function useSupportArticle(id: string) {
  return useQuery({
    queryKey: supportKeys.article(id),
    queryFn: async () => {
      const data = await getSupportArticle(id);
      return data.article;
    },
    enabled: Boolean(id),
  });
}

export function useSupportCategoryArticles(categoryId: string | null) {
  return useQuery({
    queryKey: supportKeys.categoryArticles(categoryId ?? ''),
    queryFn: () => getSupportCategoryArticles(categoryId as string),
    enabled: Boolean(categoryId),
  });
}

export function useSupportSearch(key: string) {
  return useQuery({
    queryKey: supportKeys.articles({ s: key, limit: 50 }),
    queryFn: () => searchSupportArticles({ s: key, limit: 50 }),
    enabled: Boolean(key),
  });
}

export function useSupportArticles(query: { page?: number; limit?: number; s?: string }) {
  return useQuery({
    queryKey: supportKeys.articles(query),
    queryFn: () => listSupportArticles(query),
    placeholderData: keepPreviousData,
  });
}
