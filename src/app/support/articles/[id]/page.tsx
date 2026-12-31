import type { Metadata } from 'next';
import { cache } from 'react';

import { AppShell } from '@/components/layout/app-shell';
import { SupportArticle } from '@/features/support/support-article';
import { serverFetch } from '@/lib/api/server';
import { truncate } from '@/lib/utils/format';
import type { Article } from '@/types/api';

export const dynamic = 'force-dynamic';

const loadArticle = cache(async (id: string): Promise<Article | null> => {
  try {
    const data = await serverFetch<{ article: Article }>(
      `/v1/support/articles/${encodeURIComponent(id)}`,
    );
    return data.article;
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
  const article = await loadArticle(id);
  if (!article) return { title: 'مرکز پشتیبانی دیوار' };
  return {
    title: article.title,
    description: truncate(article.body, 160),
  };
}

export default async function SupportArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AppShell variant="support" footer>
      <SupportArticle articleId={id} />
    </AppShell>
  );
}
