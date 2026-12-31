'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import { useAuthStore } from '@/features/auth/store';
import { removeBookmark } from '@/features/posts/api';
import type { PostsList } from '@/types/api';

export const accountKeys = {
  posts: (page: number, limit: number, token: string | null) =>
    ['user', 'posts', page, limit, token ?? 'guest'] as const,
  bookmarks: (page: number, limit: number, token: string | null) =>
    ['user', 'bookmarks', page, limit, token ?? 'guest'] as const,
  notes: (page: number, limit: number, token: string | null) =>
    ['user', 'notes', page, limit, token ?? 'guest'] as const,
};

function getUserList(
  path: '/v1/user/posts' | '/v1/user/bookmarks' | '/v1/user/notes',
  page: number,
  limit: number,
  token: string | null,
) {
  return apiFetch<PostsList>(path, { token, query: { page, limit } });
}

export function useUserPosts(page = 1, limit = 10) {
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);
  return useQuery({
    queryKey: accountKeys.posts(page, limit, token),
    queryFn: () => getUserList('/v1/user/posts', page, limit, token),
    enabled: hydrated && Boolean(token),
    placeholderData: keepPreviousData,
  });
}

export function useBookmarks(page = 1, limit = 4) {
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);
  return useQuery({
    queryKey: accountKeys.bookmarks(page, limit, token),
    queryFn: () => getUserList('/v1/user/bookmarks', page, limit, token),
    enabled: hydrated && Boolean(token),
    placeholderData: keepPreviousData,
  });
}

export function useNotes(page = 1, limit = 20) {
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);
  return useQuery({
    queryKey: accountKeys.notes(page, limit, token),
    queryFn: () => getUserList('/v1/user/notes', page, limit, token),
    enabled: hydrated && Boolean(token),
    placeholderData: keepPreviousData,
  });
}

export function useRemoveBookmark() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (postId: string) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return removeBookmark(postId, token);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['user', 'bookmarks'] });
      void queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}

export function verifyIdentity(nationalCode: string, token: string) {
  return apiFetch<{ verified: boolean }>('/v1/user/identity', {
    method: 'POST',
    token,
    json: { nationalCode },
  });
}

export function useVerifyIdentity() {
  const token = useAuthStore((state) => state.token);
  const setUser = useAuthStore((state) => state.setUser);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (nationalCode: string) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return verifyIdentity(nationalCode, token);
    },
    onSuccess: () => {
      const user = useAuthStore.getState().user;
      if (user) setUser({ ...user, verified: true });
      void queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}
