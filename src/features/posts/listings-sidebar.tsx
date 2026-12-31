'use client';

import { ArrowRight, ChevronDown, House } from 'lucide-react';
import Link from 'next/link';

import { SocialLinks } from '@/components/layout/social-links';
import { TrustBadges } from '@/components/layout/trust-badges';
import { Switch } from '@/components/ui/switch';
import { ErrorState, Skeleton } from '@/components/ui/states';
import { PRICE_OPTIONS } from '@/config/site';
import { locateCategory, type CategoryLocation } from '@/features/catalog/api';
import { cn } from '@/lib/utils/cn';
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
  onMinPriceChange: (value: string) => void;
  onMaxPriceChange: (value: string) => void;
  priceError: string | null;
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
  const location: CategoryLocation | null =
    categoryId && categories ? locateCategory(categories, categoryId) : null;

  return (
    <div className="listings-sidebar__category">
      <span className="listings-sidebar__category-title">دسته ها</span>
      {categoriesLoading ? (
        <div className="listings-sidebar__category-skeleton" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton key={index} className="skeleton--category-row" />
          ))}
        </div>
      ) : categoriesError ? (
        <ErrorState compact message="دریافت دسته‌بندی‌ها انجام نشد." onRetry={onRetryCategories} />
      ) : categories?.length ? (
        <ul className="listings-category-list">
          {!location ? (
            categories.map((category) => (
              <li key={category._id} className="listings-category__item">
                <button
                  type="button"
                  className="listings-category__details"
                  onClick={() => onSelectCategory(category._id)}
                >
                  <House size={16} aria-hidden="true" />
                  <span>{category.title}</span>
                </button>
              </li>
            ))
          ) : (
            <>
              <li>
                <button
                  type="button"
                  className="listings-category__all"
                  onClick={() => onSelectCategory(null)}
                >
                  <ArrowRight size={16} aria-hidden="true" />
                  <span>همه آگهی ها</span>
                </button>
              </li>
              <li className="listings-category__item listings-category__item--active">
                <button
                  type="button"
                  className="listings-category__details"
                  onClick={() => onSelectCategory(location.section._id)}
                >
                  <House size={16} aria-hidden="true" />
                  <span>{location.section.title}</span>
                </button>
                {location.children.length ? (
                  <ul className="listings-category__sublist">
                    {location.children.map((child) => (
                      <li key={child._id}>
                        <button
                          type="button"
                          className={cn(
                            'listings-category__subitem',
                            child._id === location.selected._id && 'listings-category__subitem--active',
                          )}
                          onClick={() => onSelectCategory(child._id)}
                        >
                          {child.title}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            </>
          )}
        </ul>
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
        <label className="sr-only" htmlFor={`filter-${filter.slug}`}>
          {filter.name}
        </label>
        <select
          id={`filter-${filter.slug}`}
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
    onMinPriceChange,
    onMaxPriceChange,
    priceError,
    hasActiveFilters,
    onResetFilters,
  } = props;

  return (
    <aside className="listings-sidebar" aria-label="دسته‌بندی‌ها و فیلترها">
      <CategoryNav {...props} />

      <div className="listings-sidebar__filters">
        {hasActiveFilters ? (
          <button type="button" className="listings-sidebar__reset" onClick={onResetFilters}>
            حذف همه فیلترها
          </button>
        ) : null}

        {filters.map((filter) => (
          <FilterControl
            key={filter.slug}
            filter={filter}
            value={dynamicFilters[filter.slug]}
            onChange={onDynamicFilterChange}
          />
        ))}

        <details className="filter-accordion">
          <summary>
            <span>قیمت</span>
            <ChevronDown size={14} aria-hidden="true" />
          </summary>
          <div className="filter-accordion__body filter-price">
            <div className="filter-price__row">
              <label htmlFor="min-price-selectbox">حداقل</label>
              <div className="filter-price__control">
                <select
                  id="min-price-selectbox"
                  value={minPrice}
                  onChange={(event) => onMinPriceChange(event.target.value)}
                >
                  <option value="default">مثال 750,000</option>
                  {PRICE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <span>تومان</span>
              </div>
            </div>
            <div className="filter-price__row">
              <label htmlFor="max-price-selectbox">حداکثر</label>
              <div className="filter-price__control">
                <select
                  id="max-price-selectbox"
                  value={maxPrice}
                  onChange={(event) => onMaxPriceChange(event.target.value)}
                >
                  <option value="default">مثال 750,000</option>
                  {PRICE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <span>تومان</span>
              </div>
            </div>
            {priceError ? (
              <p className="filter-price__error" role="alert">
                {priceError}
              </p>
            ) : null}
          </div>
        </details>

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
