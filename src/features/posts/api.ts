'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import { useAuthStore } from '@/features/auth/store';
import type {
  Note,
  PostCoordinates,
  PostDetail,
  PostsList,
  PostsQuery,
  PostStatus,
  PostSummary,
} from '@/types/api';

export const postsKeys = {
  all: ['posts'] as const,
  list: (query: PostsQuery) => ['posts', 'list', query] as const,
  adminList: (query: PostsQuery) => ['posts', 'admin-list', query] as const,
  detail: (id: string, token: string | null) => ['posts', 'detail', id, token ?? 'guest'] as const,
  recent: (ids: string[], token: string | null) => ['posts', 'recent', ids, token ?? 'guest'] as const,
};

export function getPosts(query: PostsQuery) {
  return apiFetch<PostsList>('/v1/post', { query: { ...query } });
}

export function getAllPosts(query: PostsQuery) {
  return apiFetch<PostsList>('/v1/post/all', { query: { ...query } });
}

export function getPost(id: string, token?: string | null) {
  return apiFetch<{ post: PostDetail }>(`/v1/post/${encodeURIComponent(id)}`, { token });
}

export type CreatePostInput = {
  categoryId: string;
  city: number;
  neighborhood: number;
  title: string;
  description: string;
  price: number;
  exchange: boolean;
  showPhone: boolean;
  map: PostCoordinates;
  categoryFields: Record<string, string | boolean>;
  pics: File[];
};

export type UpdatePostInput = {
  id: string;
  title?: string;
  description?: string;
  price?: number;
  exchange?: boolean;
  showPhone?: boolean;
  city?: number;
  neighborhood?: number;
  map?: PostCoordinates;
  categoryFields?: Record<string, string | boolean>;
  pics?: File[];
};

function createPostFormData(input: CreatePostInput) {
  const form = new FormData();
  form.set('city', String(input.city));
  form.set('neighborhood', String(input.neighborhood));
  form.set('title', input.title);
  form.set('description', input.description);
  form.set('price', String(input.price));
  form.set('exchange', String(input.exchange));
  form.set('showPhone', String(input.showPhone));
  form.set('map', JSON.stringify(input.map));
  form.set('categoryFields', JSON.stringify(input.categoryFields));
  input.pics.forEach((picture) => form.append('pics', picture, picture.name));
  return form;
}

function updatePostFormData(input: UpdatePostInput) {
  const form = new FormData();
  if (input.title !== undefined) form.set('title', input.title);
  if (input.description !== undefined) form.set('description', input.description);
  if (input.price !== undefined) form.set('price', String(input.price));
  if (input.exchange !== undefined) form.set('exchange', String(input.exchange));
  if (input.showPhone !== undefined) form.set('showPhone', String(input.showPhone));
  if (input.city !== undefined) form.set('city', String(input.city));
  if (input.neighborhood !== undefined) form.set('neighborhood', String(input.neighborhood));
  if (input.map !== undefined) form.set('map', JSON.stringify(input.map));
  if (input.categoryFields !== undefined) form.set('categoryFields', JSON.stringify(input.categoryFields));
  input.pics?.forEach((picture) => form.append('pics', picture, picture.name));
  return form;
}

export function createPost(input: CreatePostInput, token: string) {
  return apiFetch<{ post: PostDetail }>(`/v1/post/${encodeURIComponent(input.categoryId)}`, {
    method: 'POST',
    token,
    body: createPostFormData(input),
  });
}

export function updatePost(input: UpdatePostInput, token: string) {
  return apiFetch<{ post: PostDetail }>(`/v1/post/${encodeURIComponent(input.id)}`, {
    method: 'PUT',
    token,
    body: updatePostFormData(input),
  });
}

export function deletePost(id: string, token: string) {
  return apiFetch<{ removed: boolean }>(`/v1/post/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export function updatePostStatus(id: string, status: PostStatus, token: string) {
  return apiFetch<{ post: PostDetail }>(`/v1/post/${encodeURIComponent(id)}/status`, {
    method: 'PUT',
    token,
    json: { status },
  });
}

export function addBookmark(id: string, token: string) {
  return apiFetch<{ bookmarked: boolean }>(`/v1/bookmark/${encodeURIComponent(id)}`, {
    method: 'POST',
    token,
  });
}

export function removeBookmark(id: string, token: string) {
  return apiFetch<{ bookmarked: boolean }>(`/v1/bookmark/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    token,
  });
}

export function createNote(postId: string, content: string, token: string) {
  return apiFetch<{ note: Note }>('/v1/note', {
    method: 'POST',
    token,
    json: { postId, content },
  });
}

export function updateNote(noteId: string, content: string, token: string) {
  return apiFetch<{ note: Note }>(`/v1/note/${encodeURIComponent(noteId)}`, {
    method: 'PUT',
    token,
    json: { content },
  });
}

export function deleteNote(noteId: string, token: string) {
  return apiFetch<{ removed: boolean }>(`/v1/note/${encodeURIComponent(noteId)}`, {
    method: 'DELETE',
    token,
  });
}

export function usePosts(query: PostsQuery) {
  return useQuery({
    queryKey: postsKeys.list(query),
    queryFn: () => getPosts(query),
    placeholderData: keepPreviousData,
  });
}

export function useAllPosts(query: PostsQuery) {
  const token = useAuthStore((state) => state.token);
  return useQuery({
    queryKey: [...postsKeys.adminList(query), token],
    queryFn: () => getAllPostsWithToken(query, token),
    placeholderData: keepPreviousData,
    enabled: Boolean(token),
  });
}

export function getAllPostsWithToken(query: PostsQuery, token: string | null) {
  return apiFetch<PostsList>('/v1/post/all', { query: { ...query }, token });
}

export function usePost(id: string | null, initialPost?: PostDetail | null) {
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);

  return useQuery({
    queryKey: postsKeys.detail(id ?? '', token),
    queryFn: async () => {
      const data = await getPost(id as string, token);
      return data.post;
    },
    enabled: Boolean(id) && hydrated,
    initialData: token ? undefined : (initialPost ?? undefined),
  });
}

export function useRecentPosts(ids: string[]) {
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);

  return useQuery({
    queryKey: postsKeys.recent(ids, token),
    queryFn: async () => {
      const results = await Promise.allSettled(ids.map((id) => getPost(id, token)));
      return results.flatMap((result): PostDetail[] =>
        result.status === 'fulfilled' ? [result.value.post] : [],
      );
    },
    enabled: hydrated && Boolean(token) && ids.length > 0,
    staleTime: 0,
  });
}

export function useCreatePost() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreatePostInput) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return createPost(input, token);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postsKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['user', 'posts'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useUpdatePost() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdatePostInput) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return updatePost(input, token);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(postsKeys.detail(data.post._id, token), data.post);
      void queryClient.invalidateQueries({ queryKey: postsKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['user', 'posts'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useDeletePost() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return deletePost(id, token);
    },
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: postsKeys.detail(id, token) });
      void queryClient.invalidateQueries({ queryKey: postsKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['user', 'posts'] });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useUpdatePostStatus() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: PostStatus }) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return updatePostStatus(id, status, token);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: postsKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });
}

export function useToggleBookmark(postId: string) {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (nextBookmarked: boolean) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return nextBookmarked ? addBookmark(postId, token) : removeBookmark(postId, token);
    },
    onMutate: async (nextBookmarked) => {
      const key = postsKeys.detail(postId, token);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<PostDetail>(key);
      if (previous) {
        queryClient.setQueryData<PostDetail>(key, { ...previous, bookmarked: nextBookmarked });
      }
      return { previous, key };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) {
        queryClient.setQueryData(context.key, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['user', 'bookmarks'] });
    },
  });
}

export function useSaveNote(postId: string) {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      noteId,
      content,
    }: {
      noteId?: string;
      content: string;
    }): Promise<Note | { content: string }> => {
      if (!token) throw new Error('AUTH_REQUIRED');
      if (noteId) {
        const data = await updateNote(noteId, content, token);
        return data.note;
      }
      if (!content.trim()) return { content: '' };
      const data = await createNote(postId, content.trim(), token);
      return data.note;
    },
    onSuccess: (note) => {
      const key = postsKeys.detail(postId, token);
      queryClient.setQueryData<PostDetail>(key, (previous) =>
        previous ? { ...previous, note } : previous,
      );
      void queryClient.invalidateQueries({ queryKey: ['user', 'notes'] });
    },
  });
}

export function useDeleteNote() {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (noteId: string) => {
      if (!token) throw new Error('AUTH_REQUIRED');
      return deleteNote(noteId, token);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['user', 'notes'] });
      void queryClient.invalidateQueries({ queryKey: postsKeys.all });
    },
  });
}

export function findPostOrNull(posts: PostSummary[], id: string) {
  return posts.find((post) => post._id === id) ?? null;
}
