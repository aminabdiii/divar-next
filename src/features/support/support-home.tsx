'use client';

import { ArrowLeft, ChevronLeft, FileText, Headphones, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { SUPPORT_CATEGORY_CREATE_POST, SUPPORT_CATEGORY_POPULAR } from '@/config/site';
import { useSupportTree } from '@/features/support/api';
import { mediaUrl } from '@/lib/utils/media';

function SupportCardSkeleton() {
  return (
    <div className="support-article-card support-article-card--skeleton" aria-hidden="true">
      <Skeleton className="skeleton--line skeleton--short" />
      <Skeleton className="skeleton--line" />
      <Skeleton className="skeleton--line" />
    </div>
  );
}

export function SupportHome() {
  const { data: categories, isLoading, isError, refetch } = useSupportTree();
  const [query, setQuery] = useState('');
  const router = useRouter();

  const popularCategory = categories?.find((category) => category.shortName === SUPPORT_CATEGORY_POPULAR);
  const createPostCategory = categories?.find(
    (category) => category.shortName === SUPPORT_CATEGORY_CREATE_POST,
  );

  const allArticles = useMemo(
    () => (categories ?? []).flatMap((category) => category.articles ?? []),
    [categories],
  );

  const trimmed = query.trim();
  const suggestions = useMemo(
    () => (trimmed ? allArticles.filter((article) => article.title.includes(trimmed)).slice(0, 8) : []),
    [allArticles, trimmed],
  );

  const submitSearch = () => {
    if (!trimmed) return;
    router.push(`/support/search?key=${encodeURIComponent(trimmed)}`);
  };

  return (
    <main id="main-content" className="support-home-main">
      <section className="support-hero">
        <div className="container support-hero__inner">
          <div className="support-hero__copy">
            <span className="eyebrow">مرکز پشتیبانی دیوار</span>
            <h1 className="support-hero__title">چطور می‌توانیم کمکتان کنیم؟</h1>
            <span className="support-hero__subtitle">
              پاسخ پرسش‌های پرتکرار و راهنمای استفاده از دیوار، یک قدم نزدیک‌تر از همیشه.
            </span>
            <form
              className="support-hero__search"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                submitSearch();
              }}
            >
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="جستجو در مقالات..."
                aria-label="جستجو در مقالات"
                autoComplete="off"
                role="combobox"
                aria-expanded={Boolean(trimmed)}
                aria-controls="support-search-suggestions"
              />
              <button type="submit" className="support-hero__submit" aria-label="جستجو در مقالات">
                <Search size={18} aria-hidden="true" />
              </button>
              {query ? (
                <button
                  type="button"
                  className="support-hero__clear"
                  onClick={() => setQuery('')}
                  aria-label="پاک کردن جستجو"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              ) : null}
              {trimmed ? (
                <div className="support-hero__suggestions" id="support-search-suggestions">
                  <Link
                    href={`/support/search?key=${encodeURIComponent(trimmed)}`}
                    className="support-suggestion"
                  >
                    <Search size={16} aria-hidden="true" />
                    {trimmed}
                  </Link>
                  {suggestions.map((article) => (
                    <Link
                      key={article._id}
                      href={`/support/articles/${article._id}`}
                      className="support-suggestion"
                    >
                      <FileText size={16} aria-hidden="true" />
                      {article.title}
                    </Link>
                  ))}
                </div>
              ) : null}
            </form>
          </div>

          <div className="support-hero__visual" aria-hidden="true">
            <img src="/images/support/header-bg.png" alt="" width={640} height={420} />
            <div className="support-hero__note">
              <span className="support-hero__note-icon">
                <Headphones size={18} />
              </span>
              <div>
                <strong>راهنمای قدم‌به‌قدم</strong>
                <small>از ثبت آگهی تا خرید امن</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="support-container">
        {isLoading ? (
          <div aria-hidden="true">
            <div className="support-section-title">
              <p>شاید برای شما هم سوال باشد</p>
            </div>
            <div className="support-cards-grid">
              {Array.from({ length: 4 }, (_, index) => (
                <SupportCardSkeleton key={index} />
              ))}
            </div>
          </div>
        ) : isError ? (
          <ErrorState message="دریافت مقالات پشتیبانی انجام نشد." onRetry={() => void refetch()} />
        ) : (
          <>
            <section aria-labelledby="popular-articles-title">
              <div className="support-section-title">
                <p id="popular-articles-title">شاید برای شما هم سوال باشد</p>
              </div>
              {popularCategory?.articles.length ? (
                <div className="support-cards-grid">
                  {popularCategory.articles.map((article) => (
                    <Link
                      key={article._id}
                      href={`/support/articles/${article._id}`}
                      className="support-article-card"
                    >
                      <h2>{article.title}</h2>
                      <span>{article.body}</span>
                      <div className="support-article-card__more">
                        <ArrowLeft size={16} aria-hidden="true" />
                        <span>ادامه مقاله</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="support-empty">در حال حاضر مقاله‌ای در این بخش منتشر نشده است.</p>
              )}
            </section>

            <section aria-labelledby="learn-articles-title">
              <div className="support-section-title">
                <p id="learn-articles-title">با دیوار بیشتر آشنا شوید</p>
              </div>
              {createPostCategory?.articles.length ? (
                <div className="support-categories-grid">
                  {createPostCategory.articles.map((article) => (
                    <Link
                      key={article._id}
                      href={`/support/categories/${createPostCategory._id}`}
                      className="support-category-card"
                    >
                      <img
                        src={mediaUrl(createPostCategory.pic.path)}
                        alt=""
                        width={64}
                        height={64}
                        loading="lazy"
                      />
                      <div>
                        <h3>{article.title}</h3>
                        <p>{article.body}</p>
                      </div>
                      <ChevronLeft size={18} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="support-empty">در حال حاضر مطلبی برای آشنایی با دیوار منتشر نشده است.</p>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
