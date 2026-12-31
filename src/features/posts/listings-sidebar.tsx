'use client';

import { ArrowRight, ChevronDown, ChevronLeft, House, SlidersHorizontal } from 'lucide-react';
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

function CategoryTreeNode({
  category,
  depth,
  activeId,
  pathIds,
  onSelectCategory,
}: {
  category: Category;
  depth: number;
  activeId: string | null;
  pathIds: ReadonlySet<string>;
  onSelectCategory: (categoryId: string) => void;
}) {
  const active = category._id === activeId;
  const children = category.subCategories ?? [];
  const hasChildren = children.length > 0;
  const expanded = hasChildren && pathIds.has(category._id);

  return (
    <li className={cn('listings-category__item', active && 'listings-category__item--active')}>
      <button
        type="button"
        className={cn(
          depth === 0 ? 'listings-category__details' : 'listings-category__subitem',
          depth > 0 && active && 'listings-category__subitem--active',
        )}
        aria-current={active ? 'true' : undefined}
        onClick={() => onSelectCategory(category._id)}
      >
        {depth === 0 ? <House size={16} aria-hidden="true" /> : null}
        <span>{category.title}</span>
        {hasChildren ? (
          <ChevronLeft
            size={13}
            className={cn('listings-category__chevron', expanded && 'listings-category__chevron--open')}
            aria-hidden="true"
          />
        ) : null}
      </button>
      {expanded ? (
        <ul className="listings-category__sublist">
          {children.map((child) => (
            <CategoryTreeNode
              key={child._id}
              category={child}
              depth={depth + 1}
              activeId={activeId}
              pathIds={pathIds}
              onSelectCategory={onSelectCategory}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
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
  const activeId = location?.selected._id ?? null;
  const pathIds = new Set(location?.path.map((category) => category._id) ?? []);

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
        <ul className="listings-category-list">
          {location ? (
            <li>
              <button
                type="button"
                className="listings-category__all"
                onClick={() => onSelectCategory(null)}
              >
                <ArrowRight size={16} aria-hidden="true" />
                <span>همه آگهی‌ها</span>
              </button>
            </li>
          ) : null}
          {(location ? [location.root] : categories).map((category) => (
            <CategoryTreeNode
              key={category._id}
              category={category}
              depth={0}
              activeId={activeId}
              pathIds={pathIds}
              onSelectCategory={onSelectCategory}
            />
          ))}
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
                  <option value="default">بدون محدودیت</option>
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
                  <option value="default">بدون محدودیت</option>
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
