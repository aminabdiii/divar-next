'use client';

import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { useSupportSearch } from '@/features/support/api';

export function SupportSearch({ keyword }: { keyword: string }) {
  const { data, isLoading, isError, refetch } = useSupportSearch(keyword);
  const articles = data?.articles ?? [];

  return (
    <main id="main-content" className="support-narrow-main">
      <nav aria-label="مسیر صفحه" className="support-breadcrumb">
        <Link href="/support">پشتیبانی</Link>
        <ChevronLeft size={14} aria-hidden="true" />
        <span>نتایج جستجوی {keyword}</span>
      </nav>

      <h1 className="support-search-title">نتایج جستجوی {keyword}</h1>

      {!keyword ? (
        <div className="status-card status-card--inline">
          <p>عبارتی برای جستجو وارد نشده است.</p>
          <Link className="btn btn--primary" href="/support">
            جستجو در مرکز پشتیبانی
          </Link>
        </div>
      ) : isLoading ? (
        <div aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="skeleton--support-row" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message="جستجو در مقالات انجام نشد." onRetry={() => void refetch()} />
      ) : articles.length ? (
        <div className="support-article-rows">
          {articles.map((article) => (
            <Link key={article._id} href={`/support/articles/${article._id}`} className="support-article-row">
              <h2>{article.title}</h2>
              <ChevronLeft size={18} aria-hidden="true" />
            </Link>
          ))}
        </div>
      ) : (
        <p className="support-empty">مقاله‌ای با این عبارت پیدا نشد.</p>
      )}
    </main>
  );
}
