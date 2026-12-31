'use client';

import { ChevronLeft, House, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { Switch } from '@/components/ui/switch';
import { ErrorState, PageLoader, Skeleton } from '@/components/ui/states';
import { useAuthStore } from '@/features/auth/store';
import { useCategories, useSubCategories } from '@/features/catalog/api';
import { cn } from '@/lib/utils/cn';
import type { Category } from '@/types/api';

export function CategoryChooser() {
  const hydrated = useAuthStore((state) => state.hydrated);
  const token = useAuthStore((state) => state.token);
  const router = useRouter();

  const [showAll, setShowAll] = useState(false);
  const [rootId, setRootId] = useState<string | null>(null);
  const [parentId, setParentId] = useState<string | null>(null);
  const [showDescriptions, setShowDescriptions] = useState(false);
  const [query, setQuery] = useState('');

  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useCategories();
  const { data: subCategories, isLoading: subLoading } = useSubCategories();

  useEffect(() => {
    if (hydrated && !token) router.replace('/listings');
  }, [hydrated, token, router]);

  const leafCategories = useMemo(() => {
    const flat = subCategories ?? [];
    const parentIds = new Set(flat.map((category) => category.parent).filter(Boolean));
    return flat.filter((category) => !parentIds.has(category._id));
  }, [subCategories]);

  const trimmedQuery = query.trim();
  const searchResults = useMemo(
    () => (trimmedQuery ? leafCategories.filter((category) => category.title.includes(trimmedQuery)) : []),
    [leafCategories, trimmedQuery],
  );

  if (!hydrated || !token) {
    return (
      <main id="main-content" className="new-main">
        <div className="new-container">
          <PageLoader />
        </div>
      </main>
    );
  }

  const root = rootId ? categories?.find((category) => category._id === rootId) ?? null : null;
  const parent = root && parentId ? root.subCategories.find((category) => category._id === parentId) ?? null : null;

  const visibleCategories: Category[] = parent
    ? parent.subCategories
    : root
      ? root.subCategories
      : (categories ?? []);

  const backTitle = parent
    ? `بازگشت به تمام ${root?.title ?? ''}`
    : root
      ? 'بازگشت به تمام دسته بندی ها'
      : null;

  const handleBack = () => {
    if (parent) setParentId(null);
    else setRootId(null);
  };

  const handleCategoryClick = (category: Category) => {
    if (!root) {
      setRootId(category._id);
      setParentId(null);
      return;
    }
    if (!parent) {
      if (category.subCategories.length > 0) setParentId(category._id);
      else router.push(`/new/${category._id}`);
      return;
    }
    router.push(`/new/${category._id}`);
  };

  return (
    <main id="main-content" className="new-main">
      <div className="new-container">
        <h1 className="new-title">چه چیزی آگهی می‌کنید؟</h1>
        <p className="new-subtitle">با جستجو در کادر زیر، دستهٔ آگهی را انتخاب کنید.</p>

        <div className="new-search">
          <Search className="new-search__icon" size={18} aria-hidden="true" />
          <input
            id="category-search-input"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجو در دسته‌ها"
            aria-label="جستجو در دسته‌ها"
            autoComplete="off"
            role="combobox"
            aria-expanded={Boolean(trimmedQuery)}
            aria-controls="category-search-results"
          />
          {query ? (
            <button type="button" onClick={() => setQuery('')} aria-label="پاک کردن جستجو">
              <X size={18} aria-hidden="true" />
            </button>
          ) : null}
          {trimmedQuery ? (
            <div className="new-search__results" id="category-search-results">
              {subLoading ? (
                <p className="new-search__message">در حال جستجو…</p>
              ) : searchResults.length ? (
                searchResults.map((category) => (
                  <Link key={category._id} href={`/new/${category._id}`} className="new-search__result">
                    <span>{category.title}</span>
                    <ChevronLeft size={16} aria-hidden="true" />
                  </Link>
                ))
              ) : (
                <p className="new-search__message">
                  برای جستجوی شما دسته‌ای پیدا نشد. در فهرست زیر دستهٔ درست را انتخاب کنید.
                </p>
              )}
            </div>
          ) : null}
        </div>

        {!showAll ? (
          <button type="button" className="new-box new-box--button" onClick={() => setShowAll(true)}>
            <span>دیدن تمام دسته‌های دیوار</span>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        ) : (
          <div className="new-categories">
            <div className="new-guide">
              <span>نمایش راهنمای دسته‌بندی</span>
              <Switch
                checked={showDescriptions}
                onChange={setShowDescriptions}
                label="نمایش راهنمای دسته‌بندی"
              />
            </div>

            {categoriesLoading ? (
              <div aria-hidden="true">
                {Array.from({ length: 8 }, (_, index) => (
                  <Skeleton key={index} className="skeleton--new-category" />
                ))}
              </div>
            ) : categoriesError ? (
              <ErrorState message="دریافت دسته‌بندی‌ها انجام نشد." onRetry={() => void refetchCategories()} />
            ) : (
              <section aria-label="دسته‌بندی‌ها">
                {backTitle ? (
                  <button type="button" className="new-box new-box--button" onClick={handleBack}>
                    <span>{backTitle}</span>
                    <ChevronLeft size={18} aria-hidden="true" />
                  </button>
                ) : null}

                {visibleCategories.length ? (
                  visibleCategories.map((category) => (
                    <button
                      key={category._id}
                      type="button"
                      className={cn('new-box new-box--button', showDescriptions && 'new-box--with-description')}
                      onClick={() => handleCategoryClick(category)}
                    >
                      <span className="new-box__main">
                        <House size={18} aria-hidden="true" />
                        <span>{category.title}</span>
                      </span>
                      <ChevronLeft size={18} aria-hidden="true" />
                      {showDescriptions && category.description ? (
                        <span className="new-box__description">{category.description}</span>
                      ) : null}
                    </button>
                  ))
                ) : (
                  <p className="new-empty">دسته‌بندی‌ای برای نمایش وجود ندارد.</p>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
