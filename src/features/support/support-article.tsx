'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { ErrorState, Skeleton } from '@/components/ui/states';
import {
  useSupportArticle,
  useSupportCategories,
  useSupportCategoryArticles,
} from '@/features/support/api';
import { ApiError } from '@/lib/api/client';

export function SupportArticle({ articleId }: { articleId: string }) {
  const { data: article, isLoading, isError, error, refetch } = useSupportArticle(articleId);
  const categoryId = article?.categories[0] ?? null;
  const { data: categories } = useSupportCategories();
  const { data: relatedData } = useSupportCategoryArticles(categoryId);
  const category = categoryId ? categories?.find((item) => item._id === categoryId) : null;
  const related = (relatedData?.articles ?? []).filter((item) => item._id !== articleId).slice(0, 6);

  if (isLoading) {
    return (
      <main id="main-content" className="support-article-main">
        <div aria-hidden="true">
          <Skeleton className="skeleton--line skeleton--short" />
          <Skeleton className="skeleton--article-title" />
          <Skeleton className="skeleton--line" />
          <Skeleton className="skeleton--line" />
          <Skeleton className="skeleton--line" />
        </div>
      </main>
    );
  }

  if (isError || !article) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <main id="main-content" className="support-article-main">
        {notFound ? (
          <div className="status-card status-card--inline">
            <h1>مقاله موردنظر پیدا نشد</h1>
            <p>ممکن است مقاله حذف شده باشد یا هنوز منتشر نشده باشد.</p>
            <Link className="btn btn--primary" href="/support">
              بازگشت به مرکز پشتیبانی
            </Link>
          </div>
        ) : (
          <ErrorState message="دریافت مقاله انجام نشد." onRetry={() => void refetch()} />
        )}
      </main>
    );
  }

  return (
    <main id="main-content" className="support-article-main">
      <nav aria-label="مسیر صفحه" className="support-breadcrumb">
        <Link href="/support">پشتیبانی</Link>
        <ChevronLeft size={14} aria-hidden="true" />
        {category ? (
          <>
            <Link href={`/support/categories/${category._id}`}>{category.name}</Link>
            <ChevronLeft size={14} aria-hidden="true" />
          </>
        ) : null}
        <span aria-current="page">{article.title}</span>
      </nav>

      <h1 className="support-article-title">{article.title}</h1>
      <div className="support-article-content">{article.body}</div>

      {related.length ? (
        <aside className="support-related" aria-labelledby="related-articles-title">
          <p id="related-articles-title">مقالات مرتبط</p>
          {related.map((item) => (
            <Link key={item._id} href={`/support/articles/${item._id}`}>
              {item.title}
            </Link>
          ))}
        </aside>
      ) : null}
    </main>
  );
}
