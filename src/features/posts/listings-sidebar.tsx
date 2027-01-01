'use client';

import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useId } from 'react';

import { SocialLinks } from '@/components/layout/social-links';
import { TrustBadges } from '@/components/layout/trust-badges';
import { Switch } from '@/components/ui/switch';
import { ErrorState, Skeleton } from '@/components/ui/states';
import { CategoryNavigator } from '@/features/catalog/category-navigator';
import { PricePicker } from '@/features/posts/price-picker';
import type { Category, ProductField } from '@/types/api';

type ListingsSidebarProps = {
  categories: Category[] | undefined;
  categoriesLoading: boolean;
  categoriesError: boolean;
  onRetryCategories: () => void;
  categoryId: string | null;
  onSelectCategory: (categoryId: string | null) => void;
  filters: ProductField[];
  dynamicFilters: Record<string, string | boolean>;
  onDynamicFilterChange: (slug: string, value: string | boolean | null) => void;
  exchange: boolean;
  onExchangeChange: (value: boolean) => void;
  justPhoto: boolean;
  onJustPhotoChange: (value: boolean) => void;
  minPrice: string;
  maxPrice: string;
  onApplyPrice: (minPrice: string, maxPrice: string) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
};

function sortOptions(options: string[]) {
  const allNumeric = options.every((option) => option.trim() !== '' && Number.isFinite(Number(option)));
  if (!allNumeric) return options;
  return [...options].sort((a, b) => Number(b) - Number(a));
}

function CategoryNav({
  categories,
  categoriesLoading,
  categoriesError,
  onRetryCategories,
  categoryId,
  onSelectCategory,
}: Pick<
  ListingsSidebarProps,
  | 'categories'
  | 'categoriesLoading'
  | 'categoriesError'
  | 'onRetryCategories'
  | 'categoryId'
  | 'onSelectCategory'
>) {
  return (
    <div className="listings-sidebar__category">
      <span className="listings-sidebar__category-title">دسته‌بندی‌ها</span>
      {categoriesLoading ? (
        <div className="listings-sidebar__category-skeleton" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="skeleton--category-row" />
          ))}
        </div>
      ) : categoriesError ? (
        <ErrorState compact message="دریافت دسته‌بندی‌ها انجام نشد." onRetry={onRetryCategories} />
      ) : categories?.length ? (
        <CategoryNavigator
          categories={categories}
          appliedCategoryId={categoryId}
          onApplyCategory={onSelectCategory}
        />
      ) : (
        <p className="listings-sidebar__empty">دسته‌بندی‌ای ثبت نشده است.</p>
      )}
    </div>
  );
}

function FilterControl({
  filter,
  value,
  onChange,
}: {
  filter: ProductField;
  value: string | boolean | undefined;
  onChange: (slug: string, value: string | boolean | null) => void;
}) {
  const selectId = useId();

  if (filter.type === 'checkbox') {
    return (
      <div className="listings-filter-row">
        <span>{filter.name}</span>
        <Switch
          checked={value === true}
          onChange={(checked) => onChange(filter.slug, checked ? true : null)}
          label={filter.name}
        />
      </div>
    );
  }

  const options = sortOptions(filter.options);
  return (
    <details className="filter-accordion">
      <summary>
        <span>{filter.name}</span>
        <ChevronDown size={14} aria-hidden="true" />
      </summary>
      <div className="filter-accordion__body">
        <label className="sr-only" htmlFor={selectId}>
          {filter.name}
        </label>
        <select
          id={selectId}
          className="filter-select"
          value={typeof value === 'string' ? value : ''}
          onChange={(event) => onChange(filter.slug, event.target.value || null)}
        >
          <option value="">همه</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>
    </details>
  );
}

export function ListingsSidebar(props: ListingsSidebarProps) {
  const {
    filters,
    dynamicFilters,
    onDynamicFilterChange,
    exchange,
    onExchangeChange,
    justPhoto,
    onJustPhotoChange,
    minPrice,
    maxPrice,
    onApplyPrice,
    hasActiveFilters,
    onResetFilters,
  } = props;

  return (
    <aside className="listings-sidebar" aria-label="دسته‌بندی‌ها و فیلترها">
      <CategoryNav {...props} />

      <div className="listings-sidebar__filters">
        <div className="listings-sidebar__filters-head">
          <span className="listings-sidebar__filters-title">
            <SlidersHorizontal size={15} aria-hidden="true" />
            فیلترها
          </span>
          {hasActiveFilters ? (
            <button type="button" className="listings-sidebar__reset" onClick={onResetFilters}>
              حذف همه
            </button>
          ) : null}
        </div>

        {filters.map((filter) => (
          <FilterControl
            key={filter.slug}
            filter={filter}
            value={dynamicFilters[filter.slug]}
            onChange={onDynamicFilterChange}
          />
        ))}

        <PricePicker minPrice={minPrice} maxPrice={maxPrice} onApply={onApplyPrice} />

        <div className="listings-filter-row">
          <span>معاوضه</span>
          <Switch checked={exchange} onChange={onExchangeChange} label="معاوضه" />
        </div>
        <div className="listings-filter-row">
          <span>فقط عکس دار</span>
          <Switch checked={justPhoto} onChange={onJustPhotoChange} label="فقط عکس دار" />
        </div>
      </div>

      <nav className="listings-sidebar__links" aria-label="پیوندهای مفید">
        <Link href="/about">درباره دیوار</Link>
        <Link href="/download">دریافت برنامه</Link>
        <Link href="/support">بلاگ دیوار</Link>
        <Link href="/contact">ارتباط با ما</Link>
      </nav>
      <SocialLinks className="listings-sidebar__socials" itemClassName="listings-sidebar__social-link" />
      <TrustBadges className="trust-badges--sidebar" imageClassName="trust-badge__image--sidebar" />
    </aside>
  );
}
