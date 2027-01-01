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
import {
  DEFAULT_PRICE,
  applyCategoryToListingsState,
  listingsSearchParams,
  type ListingsState,
} from '@/features/posts/listings-params';
import { formatPriceSummary } from '@/features/posts/price';
import { fieldValueToText, formatNumber } from '@/lib/utils/format';
import type { PostsQuery } from '@/types/api';

function ListingsInner({ state, cityIds }: { state: ListingsState; cityIds: string }) {
  const router = useRouter();
  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useCategories();

  const [filtersOpen, setFiltersOpen] = useState(false);

  const location = state.categoryId && categories ? locateCategory(categories, state.categoryId) : null;
  const filters = location?.selected.filters ?? [];

  const priceParam = useMemo(() => {
    if (state.minPrice === DEFAULT_PRICE && state.maxPrice === DEFAULT_PRICE) return undefined;
    const low = state.minPrice === DEFAULT_PRICE ? '' : state.minPrice;
    const high = state.maxPrice === DEFAULT_PRICE ? '' : state.maxPrice;
    return `${low}|${high}`;
  }, [state.minPrice, state.maxPrice]);

  const filterJson = useMemo(() => {
    const entries = Object.entries(state.dynamicFilters).filter(([, value]) => value !== '');
    return entries.length ? JSON.stringify(Object.fromEntries(entries)) : undefined;
  }, [state.dynamicFilters]);

  const query: PostsQuery = useMemo(
    () => ({
      city: cityIds || undefined,
      limit: 20,
      page: state.page,
      categoryId: state.categoryId ?? undefined,
      search: state.searchValue || undefined,
      exchange: state.exchange ? true : undefined,
      hasPhoto: state.hasPhoto ? true : undefined,
      price: priceParam,
      filters: filterJson,
    }),
    [
      cityIds,
      state.page,
      state.categoryId,
      state.searchValue,
      state.exchange,
      state.hasPhoto,
      priceParam,
      filterJson,
    ],
  );

  const { data, isLoading, isError, isFetching, refetch } = usePosts(query);
  const posts = data?.posts ?? [];
  const pagination = data?.pagination;

  const hasActiveFilters =
    state.exchange ||
    state.hasPhoto ||
    state.minPrice !== DEFAULT_PRICE ||
    state.maxPrice !== DEFAULT_PRICE ||
    Object.keys(state.dynamicFilters).length > 0;

  const commit = (patch: Partial<ListingsState>, options?: { scrollToTop?: boolean }) => {
    const next = { ...state, ...patch };
    const href = listingsSearchParams(next, window.location.search);
    const current = `${window.location.pathname}${window.location.search}`;
    if (href === current) return;
    router.push(href, { scroll: false });
    if (options?.scrollToTop) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    commit({
      exchange: false,
      hasPhoto: false,
      minPrice: DEFAULT_PRICE,
      maxPrice: DEFAULT_PRICE,
      dynamicFilters: {},
      page: 1,
    });
  };

  const selectCategory = (nextCategoryId: string | null) => {
    setFiltersOpen(false);
    const next = applyCategoryToListingsState(categories, state, nextCategoryId);
    commit({
      categoryId: next.categoryId,
      dynamicFilters: next.dynamicFilters,
      page: next.page,
    });
  };

  const clearSearch = () => {
    commit({ searchValue: '', page: 1 });
  };

  const changePage = (nextPage: number) => {
    commit({ page: nextPage }, { scrollToTop: true });
  };

  const activeChips: Array<{ key: string; label: string; onRemove: () => void }> = [];
  if (state.exchange) {
    activeChips.push({
      key: 'exchange',
      label: 'معاوضه',
      onRemove: () => commit({ exchange: false, page: 1 }),
    });
  }
  if (state.hasPhoto) {
    activeChips.push({
      key: 'hasPhoto',
      label: 'فقط عکس دار',
      onRemove: () => commit({ hasPhoto: false, page: 1 }),
    });
  }
  const priceSummary = formatPriceSummary(state.minPrice, state.maxPrice);
  if (priceSummary) {
    activeChips.push({
      key: 'price',
      label: `قیمت: ${priceSummary}`,
      onRemove: () =>
        commit({ minPrice: DEFAULT_PRICE, maxPrice: DEFAULT_PRICE, page: 1 }),
    });
  }
  for (const [slug, value] of Object.entries(state.dynamicFilters)) {
    const field = filters.find((item) => item.slug === slug);
    activeChips.push({
      key: `filter-${slug}`,
      label: `${field?.name ?? slug}: ${fieldValueToText(value)}`,
      onRemove: () => {
        const nextFilters = { ...state.dynamicFilters };
        delete nextFilters[slug];
        commit({ dynamicFilters: nextFilters, page: 1 });
      },
    });
  }

  const sidebarProps = {
    categories,
    categoriesLoading,
    categoriesError,
    onRetryCategories: () => void refetchCategories(),
    categoryId: state.categoryId,
    onSelectCategory: selectCategory,
    filters,
    dynamicFilters: state.dynamicFilters,
    onDynamicFilterChange: (slug: string, value: string | boolean | null) => {
      const nextFilters = { ...state.dynamicFilters };
      if (value === null) delete nextFilters[slug];
      else nextFilters[slug] = value;
      commit({ dynamicFilters: nextFilters, page: 1 });
    },
    exchange: state.exchange,
    onExchangeChange: (value: boolean) => commit({ exchange: value, page: 1 }),
    justPhoto: state.hasPhoto,
    onJustPhotoChange: (value: boolean) => commit({ hasPhoto: value, page: 1 }),
    minPrice: state.minPrice,
    maxPrice: state.maxPrice,
    onApplyPrice: (minPrice: string, maxPrice: string) =>
      commit({ minPrice, maxPrice, page: 1 }),
    hasActiveFilters,
    onResetFilters: resetFilters,
  };

  const heading = state.searchValue
    ? 'نتایج جستجو'
    : (location?.selected.title ?? 'همهٔ آگهی‌ها');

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
          {activeChips.length ? (
            <span className="listings-toolbar__count" aria-label={`${formatNumber(activeChips.length)} فیلتر فعال`}>
              {formatNumber(activeChips.length)}
            </span>
          ) : null}
        </button>
        {state.searchValue ? (
          <div className="listings-search-note">
            <span>
              نتایج جستجو برای «<strong>{state.searchValue}</strong>»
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

      {activeChips.length ? (
        <div className="listings-active-filters" aria-label="فیلترهای فعال">
          {activeChips.map((chip) => (
            <span key={chip.key} className="filter-chip">
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={chip.onRemove}
                aria-label={`حذف فیلتر ${chip.label}`}
              >
                <X size={13} aria-hidden="true" />
              </button>
            </span>
          ))}
          <button type="button" className="filter-chip__clear" onClick={resetFilters}>
            حذف همه
          </button>
        </div>
      ) : null}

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
          ) : posts.length ? (
            <div className="listings-grid">
              {posts.map((post) => (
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
              page={state.page}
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
        footer={
          <div className="filters-drawer-actions">
            {hasActiveFilters ? (
              <button type="button" className="btn btn--outline" onClick={resetFilters}>
                <RotateCcw size={14} aria-hidden="true" />
                حذف فیلترها
              </button>
            ) : null}
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setFiltersOpen(false)}
            >
              مشاهده نتایج
            </button>
          </div>
        }
      >
        <ListingsSidebar {...sidebarProps} />
      </Modal>
    </main>
  );
}

export function ListingsExplorer({ state }: { state: ListingsState }) {
  const cities = useCityStore((store) => store.cities);
  const cityIds = cities.map((city) => city.id).join('|');

  return <ListingsInner state={state} cityIds={cityIds} />;
}
