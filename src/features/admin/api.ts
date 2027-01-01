'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import { useAuthStore } from '@/features/auth/store';
import { catalogKeys } from '@/features/catalog/api';
import { postsKeys } from '@/features/posts/api';
import { socialKeys } from '@/features/socials/api';
import type {
  AdminUsersData,
  Article,
  DashboardData,
  ProductField,
  Social,
  SupportCategory,
  UserRole,
} from '@/types/api';

export const adminKeys = {
  dashboard: ['admin', 'dashboard'] as const,
  users: (page: number, limit: number) => ['admin', 'users', page, limit] as const,
};

function useAdminToken() {
  return useAuthStore((state) => state.token);
}

export function getDashboard(token: string | null) {
  return apiFetch<DashboardData>('/v1/dashboard', { token });
}

export function getAdminUsers(page: number, limit: number, token: string | null) {
  return apiFetch<AdminUsersData>('/v1/users', { token, query: { page, limit } });
}

export function useAdminDashboard() {
  const token = useAdminToken();
  return useQuery({
    queryKey: [...adminKeys.dashboard, token],
    queryFn: () => getDashboard(token),
    enabled: Boolean(token),
  });
}

export function useAdminUsers(page: number, limit = 10) {
  const token = useAdminToken();
  return useQuery({
    queryKey: [...adminKeys.users(page, limit), token],
    queryFn: () => getAdminUsers(page, limit, token),
    placeholderData: keepPreviousData,
    enabled: Boolean(token),
  });
}

export function useChangeUserRole() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: UserRole }) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return apiFetch<{ user: unknown }>(`/v1/users/${encodeURIComponent(id)}`, {
        method: 'PUT',
        token,
        json: { role },
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useBanUser() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return apiFetch<{ removed: boolean; banned?: boolean }>(
        `/v1/users/ban/${encodeURIComponent(id)}`,
        { method: 'POST', token },
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export type ArticleInput = {
  title: string;
  body: string;
  shortName: string;
  categories: string[];
  published?: boolean;
};

export function createArticle(input: ArticleInput, token: string) {
  return apiFetch<{ article: Article }>('/v1/support/articles', {
    method: 'POST',
    token,
    json: input,
  });
}

export function updateArticle(id: string, input: Partial<ArticleInput>, token: string) {
  return apiFetch<{ article: Article }>(`/v1/support/articles/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    json: input,
  });
}

export function deleteArticle(id: string, token: string) {
  return apiFetch<{ removed: boolean }>(`/v1/support/articles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export function useCreateArticle() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: ArticleInput) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return createArticle(input, token);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['support'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useUpdateArticle() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: Partial<ArticleInput> }) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return updateArticle(id, input, token);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['support'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useDeleteArticle() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return deleteArticle(id, token);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['support'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export type CategoryFieldsInput = {
  productFields: ProductField[];
  filters: ProductField[];
};

function appendCategoryFields(form: FormData, input: CategoryFieldsInput) {
  form.set('productFields', JSON.stringify(input.productFields));
  form.set('filters', JSON.stringify(input.filters));
}

export type RootCategoryInput = CategoryFieldsInput & {
  title: string;
  slug: string;
  description: string;
  icon?: File | null;
};

export type ChildCategoryInput = CategoryFieldsInput & {
  title: string;
  slug: string;
  description: string;
  parent: string;
};

function rootCategoryFormData(input: RootCategoryInput) {
  const form = new FormData();
  form.set('title', input.title);
  form.set('slug', input.slug);
  form.set('description', input.description);
  appendCategoryFields(form, input);
  if (input.icon) form.set('icon', input.icon, input.icon.name);
  return form;
}

export function createRootCategory(input: RootCategoryInput, token: string) {
  return apiFetch<{ category: unknown }>('/v1/category', {
    method: 'POST',
    token,
    body: rootCategoryFormData(input),
  });
}

export function updateRootCategory(id: string, input: RootCategoryInput, token: string) {
  return apiFetch<{ category: unknown }>(`/v1/category/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    body: rootCategoryFormData(input),
  });
}

export function deleteRootCategory(id: string, token: string) {
  return apiFetch<{ removed: boolean }>(`/v1/category/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export function createChildCategory(input: ChildCategoryInput, token: string) {
  return apiFetch<{ category: unknown }>('/v1/category/sub', {
    method: 'POST',
    token,
    json: input,
  });
}

export function updateChildCategory(
  id: string,
  input: Omit<ChildCategoryInput, 'parent'>,
  token: string,
) {
  return apiFetch<{ category: unknown }>(`/v1/category/sub/${encodeURIComponent(id)}`, {
    method: 'PUT',
    token,
    json: input,
  });
}

export function deleteChildCategory(id: string, token: string) {
  return apiFetch<{ removed: boolean }>(`/v1/category/sub/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export function useCatalogMutations() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: catalogKeys.roots });
    void queryClient.invalidateQueries({ queryKey: catalogKeys.children });
  };
  const requireToken = () => {
    if (!token) throw new Error('AUTH_REQUIRED');
    return token;
  };

  return {
    createRoot: useMutation({
      mutationFn: (input: RootCategoryInput) => createRootCategory(input, requireToken()),
      onSuccess: invalidate,
    }),
    updateRoot: useMutation({
      mutationFn: ({ id, input }: { id: string; input: RootCategoryInput }) =>
        updateRootCategory(id, input, requireToken()),
      onSuccess: invalidate,
    }),
    deleteRoot: useMutation({
      mutationFn: (id: string) => deleteRootCategory(id, requireToken()),
      onSuccess: invalidate,
    }),
    createChild: useMutation({
      mutationFn: (input: ChildCategoryInput) => createChildCategory(input, requireToken()),
      onSuccess: invalidate,
    }),
    updateChild: useMutation({
      mutationFn: ({ id, input }: { id: string; input: Omit<ChildCategoryInput, 'parent'> }) =>
        updateChildCategory(id, input, requireToken()),
      onSuccess: invalidate,
    }),
    deleteChild: useMutation({
      mutationFn: (id: string) => deleteChildCategory(id, requireToken()),
      onSuccess: invalidate,
    }),
  };
}

export type SupportCategoryInput = {
  name: string;
  shortName: string;
  pic?: File | null;
};

function supportCategoryFormData(input: SupportCategoryInput) {
  const form = new FormData();
  form.set('name', input.name);
  form.set('shortName', input.shortName);
  if (input.pic) form.set('pic', input.pic, input.pic.name);
  return form;
}

export function useSupportCategoryMutations() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['support'] });
  };
  const requireToken = () => {
    if (!token) throw new Error('AUTH_REQUIRED');
    return token;
  };

  return {
    create: useMutation({
      mutationFn: (input: SupportCategoryInput) =>
        apiFetch<{ category: SupportCategory }>('/v1/support/categories', {
          method: 'POST',
          token: requireToken(),
          body: supportCategoryFormData(input),
        }),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: SupportCategoryInput }) =>
        apiFetch<{ category: SupportCategory }>(
          `/v1/support/categories/${encodeURIComponent(id)}`,
          { method: 'PUT', token: requireToken(), body: supportCategoryFormData(input) },
        ),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) =>
        apiFetch<{ removed: boolean }>(`/v1/support/categories/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          token: requireToken(),
        }),
      onSuccess: invalidate,
    }),
  };
}

export type SocialInput = {
  name: string;
  link: string;
  icon?: File | null;
};

function socialFormData(input: SocialInput) {
  const form = new FormData();
  form.set('name', input.name);
  form.set('link', input.link);
  if (input.icon) form.set('icon', input.icon, input.icon.name);
  return form;
}

export function useSocialMutations() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: socialKeys.all });
  };
  const requireToken = () => {
    if (!token) throw new Error('AUTH_REQUIRED');
    return token;
  };

  return {
    create: useMutation({
      mutationFn: (input: SocialInput) =>
        apiFetch<{ social: Social }>('/v1/social', {
          method: 'POST',
          token: requireToken(),
          body: socialFormData(input),
        }),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: SocialInput }) =>
        apiFetch<{ social: Social }>(`/v1/social/${encodeURIComponent(id)}`, {
          method: 'PUT',
          token: requireToken(),
          body: socialFormData(input),
        }),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) =>
        apiFetch<{ removed: boolean }>(`/v1/social/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          token: requireToken(),
        }),
      onSuccess: invalidate,
    }),
  };
}

export function usePostAdminMutations() {
  const token = useAdminToken();
  const queryClient = useQueryClient();
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: postsKeys.all });
    void queryClient.invalidateQueries({ queryKey: ['admin'] });
  };
  const requireToken = () => {
    if (!token) throw new Error('AUTH_REQUIRED');
    return token;
  };
  return { invalidate, requireToken };
}
