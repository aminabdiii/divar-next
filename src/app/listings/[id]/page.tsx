import type { Metadata } from 'next';
import { cache } from 'react';

import { AppShell } from '@/components/layout/app-shell';
import { PostDetail } from '@/features/posts/post-detail';
import { serverFetch } from '@/lib/api/server';
import { truncate } from '@/lib/utils/format';
import type { PostDetail as PostDetailType } from '@/types/api';

export const dynamic = 'force-dynamic';

const loadInitialPost = cache(async (id: string): Promise<PostDetailType | null> => {
  try {
    const data = await serverFetch<{ post: PostDetailType }>(`/v1/post/${encodeURIComponent(id)}`);
    return data.post;
  } catch {
    return null;
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await loadInitialPost(id);
  if (!post) return { title: 'آگهی' };
  return {
    title: post.title,
    description: truncate(post.description, 160),
    openGraph: {
      title: post.title,
      description: truncate(post.description, 160),
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const initialPost = await loadInitialPost(id);

  return (
    <AppShell variant="full" footer>
      <PostDetail postId={id} initialPost={initialPost} />
    </AppShell>
  );
}
