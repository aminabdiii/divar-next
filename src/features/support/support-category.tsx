'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { useSupportTree } from '@/features/support/api';
import { mediaUrl } from '@/lib/utils/media';

export function SupportCategory({ categoryId }: { categoryId: string }) {
  const { data: categories, isLoading, isError, refetch } = useSupportTree();
  const category = categories?.find((item) => item._id === categoryId) ?? null;

  if (isLoading) {
    return (
      <main id="main-content" className="support-narrow-main">
        <div aria-hidden="true">
          <Skeleton className="skeleton--line skeleton--short" />
          <div className="support-category-header">
            <Skeleton className="skeleton--support-icon" />
            <Skeleton className="skeleton--line skeleton--short" />
          </div>
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="skeleton--support-row" />
          ))}
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main id="main-content" className="support-narrow-main">
        <ErrorState message="دریافت دسته‌بندی مقالات انجام نشد." onRetry={() => void refetch()} />
      </main>
    );
  }

  if (!category) {
    return (
      <main id="main-content" className="support-narrow-main">
        <div className="status-card status-card--inline">
          <h1>دسته‌بندی موردنظر پیدا نشد</h1>
          <p>ممکن است این دسته‌بندی حذف شده باشد.</p>
          <Link className="btn btn--primary" href="/support">
            بازگشت به مرکز پشتیبانی
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="support-narrow-main">
      <nav aria-label="مسیر صفحه" className="support-breadcrumb">
        <Link href="/support">پشتیبانی</Link>
        <ChevronLeft size={14} aria-hidden="true" />
        <span aria-current="page">{category.name}</span>
      </nav>

      <div className="support-category-header">
        <img src={mediaUrl(category.pic.path)} alt="" width={115} height={80} />
        <h1>{category.name}</h1>
      </div>

      {category.articles.length ? (
        <div className="support-article-rows">
          {category.articles.map((article) => (
            <Link key={article._id} href={`/support/articles/${article._id}`} className="support-article-row">
              <div>
                <h2>{article.title}</h2>
                <span>{article.body}</span>
              </div>
              <ChevronLeft size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="support-empty">در این دسته‌بندی هنوز مقاله‌ای منتشر نشده است.</p>
      )}
    </main>
  );
}
