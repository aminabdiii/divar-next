import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';

import { AppShell } from '@/components/layout/app-shell';
import { PostDetail } from '@/features/posts/post-detail';
import { ServerApiError, serverFetch } from '@/lib/api/server';
import { truncate } from '@/lib/utils/format';
import type { PostDetail as PostDetailType } from '@/types/api';

export const dynamic = 'force-dynamic';

type InitialPostResult =
  | { status: 'ok'; post: PostDetailType }
  | { status: 'not-found' }
  | { status: 'error' };

const loadInitialPost = cache(async (id: string): Promise<InitialPostResult> => {
  try {
    const data = await serverFetch<{ post: PostDetailType }>(`/v1/post/${encodeURIComponent(id)}`);
    return { status: 'ok', post: data.post };
  } catch (error) {
    if (error instanceof ServerApiError && error.status === 404) {
      return { status: 'not-found' };
    }
    return { status: 'error' };
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await loadInitialPost(id);
  if (result.status !== 'ok') return { title: 'آگهی' };
  return {
    title: result.post.title,
    description: truncate(result.post.description, 160),
    openGraph: {
      title: result.post.title,
      description: truncate(result.post.description, 160),
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await loadInitialPost(id);

  if (result.status === 'not-found') {
    notFound();
  }

  if (result.status === 'error') {
    throw new ServerApiError(502, 'Failed to load post');
  }

  return (
    <AppShell variant="full" footer>
      <PostDetail postId={id} initialPost={result.post} />
    </AppShell>
  );
}
