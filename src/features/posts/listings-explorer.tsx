'use client';

import { RotateCcw, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

import { Modal } from '@/components/ui/modal';
import { Pagination } from '@/components/ui/pagination';
import { ErrorState } from '@/components/ui/states';
import { locateCategory, useCategories } from '@/features/catalog/api';
import { useCityStore } from '@/features/cities/store';
import { ListingsSidebar } from '@/features/posts/listings-sidebar';
import { PostCard, PostCardSkeleton } from '@/features/posts/post-card';
import { usePosts } from '@/features/posts/api';
import { formatNumber } from '@/lib/utils/format';
import type { PostsQuery } from '@/types/api';

const DEFAULT_PRICE = 'default';

function ListingsInner({
  categoryId,
  searchValue,
  cityIds,
}: {
  categoryId: string | null;
  searchValue: string;
  cityIds: string;
}) {
  const router = useRouter();
  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useCategories();

  const [page, setPage] = useState(1);
  const [exchange, setExchange] = useState(false);
  const [justPhoto, setJustPhoto] = useState(false);
  const [minPrice, setMinPrice] = useState(DEFAULT_PRICE);
  const [maxPrice, setMaxPrice] = useState(DEFAULT_PRICE);
  const [dynamicFilters, setDynamicFilters] = useState<Record<string, string | boolean>>({});
  const [filtersOpen, setFiltersOpen] = useState(false);

  const location = categoryId && categories ? locateCategory(categories, categoryId) : null;
  const filters = location?.selected.filters ?? [];

  const priceError = useMemo(() => {
    if (minPrice === DEFAULT_PRICE || maxPrice === DEFAULT_PRICE) return null;
    return Number(minPrice) > Number(maxPrice) ? 'حداقل قیمت نباید بیشتر از حداکثر باشد.' : null;
  }, [minPrice, maxPrice]);

  const priceParam = useMemo(() => {
    if (priceError) return undefined;
    if (minPrice === DEFAULT_PRICE && maxPrice === DEFAULT_PRICE) return undefined;
    const low = minPrice === DEFAULT_PRICE ? '' : minPrice;
    const high = maxPrice === DEFAULT_PRICE ? '' : maxPrice;
    return `${low}|${high}`;
  }, [minPrice, maxPrice, priceError]);

  const filterJson = useMemo(() => {
    const entries = Object.entries(dynamicFilters).filter(([, value]) => value !== '');
    return entries.length ? JSON.stringify(Object.fromEntries(entries)) : undefined;
  }, [dynamicFilters]);

  const query: PostsQuery = useMemo(
    () => ({
      city: cityIds || undefined,
      limit: 20,
      page,
      categoryId: categoryId ?? undefined,
      search: searchValue || undefined,
      exchange: exchange ? true : undefined,
      price: priceParam,
      filters: filterJson,
    }),
    [cityIds, page, categoryId, searchValue, exchange, priceParam, filterJson],
  );

  const { data, isLoading, isError, isFetching, refetch } = usePosts(query);
  const posts = data?.posts ?? [];
  const visiblePosts = justPhoto ? posts.filter((post) => post.pics.length > 0) : posts;
  const pagination = data?.pagination;

  const hasActiveFilters =
    exchange ||
    justPhoto ||
    minPrice !== DEFAULT_PRICE ||
    maxPrice !== DEFAULT_PRICE ||
    Object.keys(dynamicFilters).length > 0;

  const resetFilters = () => {
    setExchange(false);
    setJustPhoto(false);
    setMinPrice(DEFAULT_PRICE);
    setMaxPrice(DEFAULT_PRICE);
    setDynamicFilters({});
    setPage(1);
  };

  const selectCategory = (nextCategoryId: string | null) => {
    setFiltersOpen(false);
    const params = new URLSearchParams(window.location.search);
    if (nextCategoryId) params.set('categoryID', nextCategoryId);
    else params.delete('categoryID');
    params.delete('page');
    const search = params.toString();
    router.push(search ? `/listings?${search}` : '/listings');
  };

  const clearSearch = () => {
    const params = new URLSearchParams(window.location.search);
    params.delete('value');
    params.delete('page');
    const search = params.toString();
    router.push(search ? `/listings?${search}` : '/listings');
  };

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sidebarProps = {
    categories,
    categoriesLoading,
    categoriesError,
    onRetryCategories: () => void refetchCategories(),
    categoryId,
    onSelectCategory: selectCategory,
    filters,
    dynamicFilters,
    onDynamicFilterChange: (slug: string, value: string | boolean | null) => {
      setDynamicFilters((current) => {
        const next = { ...current };
        if (value === null) delete next[slug];
        else next[slug] = value;
        return next;
      });
      setPage(1);
    },
    exchange,
    onExchangeChange: (value: boolean) => {
      setExchange(value);
      setPage(1);
    },
    justPhoto,
    onJustPhotoChange: (value: boolean) => {
      setJustPhoto(value);
      setPage(1);
    },
    minPrice,
    maxPrice,
    onMinPriceChange: (value: string) => {
      setMinPrice(value);
      setPage(1);
    },
    onMaxPriceChange: (value: string) => {
      setMaxPrice(value);
      setPage(1);
    },
    priceError,
    hasActiveFilters,
    onResetFilters: resetFilters,
  };

  const heading = searchValue ? 'نتایج جستجو' : (location?.selected.title ?? 'همهٔ آگهی‌ها');

  return (
    <main id="main-content" className="listings-main">
      <header className="listings-head">
        <div>
          <span className="eyebrow">بازار دیوار</span>
          <h1 className="listings-head__title">{heading}</h1>
          <p className="listings-head__meta" aria-live="polite">
            {pagination
              ? `${formatNumber(pagination.totalPosts)} آگهی برای نمایش`
              : isLoading
                ? 'در حال آماده‌سازی آگهی‌ها…'
                : 'آگهی‌های خرید و فروش، خدمات و استخدام'}
          </p>
        </div>
        {hasActiveFilters ? (
          <button type="button" className="listings-head__reset" onClick={resetFilters}>
            <RotateCcw size={14} aria-hidden="true" />
            حذف فیلترها
          </button>
        ) : null}
      </header>

      <div className="listings-toolbar">
        <button
          type="button"
          className="btn btn--outline listings-toolbar__filters"
          onClick={() => setFiltersOpen(true)}
        >
          <SlidersHorizontal size={16} aria-hidden="true" />
          دسته‌ها و فیلترها
        </button>
        {searchValue ? (
          <div className="listings-search-note">
            <span>
              نتایج جستجو برای «<strong>{searchValue}</strong>»
            </span>
            <button type="button" onClick={clearSearch} aria-label="پاک کردن جستجو">
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        ) : null}
        {isFetching && !isLoading ? (
          <span className="listings-toolbar__updating" role="status">
            در حال به‌روزرسانی…
          </span>
        ) : null}
      </div>

      <div className="listings-layout">
        <div className="listings-layout__sidebar">
          <ListingsSidebar {...sidebarProps} />
        </div>

        <section className="listings-layout__content" aria-label="فهرست آگهی‌ها" aria-busy={isLoading}>
          {isLoading ? (
            <div className="listings-grid" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <PostCardSkeleton key={index} />
              ))}
            </div>
          ) : isError ? (
            <ErrorState message="دریافت آگهی‌ها انجام نشد." onRetry={() => void refetch()} />
          ) : visiblePosts.length ? (
            <div className="listings-grid">
              {visiblePosts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <div className="listings-empty" role="status">
              <span className="listings-empty__icon" aria-hidden="true">
                <SearchX size={26} />
              </span>
              <h2>آگهی‌ای با این مشخصات پیدا نشد</h2>
              <p>فیلترها را تغییر بده یا جستجو را در شهرها و دسته‌های دیگر امتحان کن.</p>
              {hasActiveFilters ? (
                <button type="button" className="btn btn--outline btn--sm" onClick={resetFilters}>
                  حذف فیلترها
                </button>
              ) : null}
            </div>
          )}

          {pagination ? (
            <Pagination
              page={page}
              totalPages={pagination.totalPages}
              onChange={changePage}
              className="listings-pagination"
              label="صفحه‌بندی آگهی‌ها"
            />
          ) : null}
        </section>
      </div>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="دسته‌ها و فیلترها"
        panelClassName="filters-drawer-panel"
        overlayClassName="filters-drawer-overlay"
      >
        <ListingsSidebar {...sidebarProps} />
      </Modal>
    </main>
  );
}

export function ListingsExplorer({
  categoryId,
  searchValue,
}: {
  categoryId: string | null;
  searchValue: string;
}) {
  const cities = useCityStore((state) => state.cities);
  const cityIds = cities.map((city) => city.id).join('|');

  return (
    <ListingsInner
      key={`${categoryId ?? 'all'}|${searchValue}|${cityIds}`}
      categoryId={categoryId}
      searchValue={searchValue}
      cityIds={cityIds}
    />
  );
}
