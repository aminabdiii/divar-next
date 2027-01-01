'use client';

import { ArrowRight, Check, ChevronLeft } from 'lucide-react';
import { useState } from 'react';

import { getCategoryIcon } from '@/features/catalog/category-icons';
import { categoryHasChildren, locateCategory } from '@/features/catalog/tree';
import { cn } from '@/lib/utils/cn';
import type { Category } from '@/types/api';

type CategoryNavigatorProps = {
  categories: Category[];
  appliedCategoryId: string | null;
  onApplyCategory: (categoryId: string | null) => void;
  className?: string;
};

export function CategoryNavigator({
  categories,
  appliedCategoryId,
  onApplyCategory,
  className,
}: CategoryNavigatorProps) {
  // Browsing a branch is temporary navigation state; applying a filter is separate.
  const [browseId, setBrowseId] = useState<string | null>(appliedCategoryId);
  const [appliedSnapshot, setAppliedSnapshot] = useState(appliedCategoryId);

  if (appliedSnapshot !== appliedCategoryId) {
    setAppliedSnapshot(appliedCategoryId);
    setBrowseId(appliedCategoryId);
  }

  const appliedLocation = appliedCategoryId ? locateCategory(categories, appliedCategoryId) : null;
  const browseLocation = browseId ? locateCategory(categories, browseId) : null;
  const currentBranch = browseLocation?.selected ?? null;
  const browsePath = browseLocation?.path ?? [];
  const children = currentBranch ? (currentBranch.subCategories ?? []) : categories;
  const unknownApplied = Boolean(appliedCategoryId && !appliedLocation);
  const appliedIsCurrent = Boolean(
    appliedLocation && currentBranch && appliedLocation.selected._id === currentBranch._id,
  );

  const handleCategoryClick = (category: Category) => {
    if (categoryHasChildren(category)) {
      setBrowseId(category._id);
      return;
    }
    setBrowseId(category._id);
    onApplyCategory(category._id);
  };

  const handleBack = () => {
    if (!browseLocation) return;
    if (browsePath.length > 1) {
      setBrowseId(browsePath[browsePath.length - 2]._id);
    } else {
      setBrowseId(null);
    }
  };

  const renderPath = (path: Category[], selectedId: string, onNavigate: (id: string) => void) => (
    <nav className="category-browser__path" aria-label="مسیر دسته‌بندی">
      {path.map((category, index) => {
        const isLast = index === path.length - 1;
        return (
          <span key={category._id} className="category-browser__path-item">
            {index > 0 ? (
              <span className="category-browser__separator" aria-hidden="true">
                /
              </span>
            ) : null}
            <button
              type="button"
              className={cn(
                'category-browser__crumb',
                isLast && 'category-browser__crumb--current',
              )}
              aria-current={category._id === selectedId && isLast ? 'true' : undefined}
              onClick={() => onNavigate(category._id)}
            >
              {category.title}
            </button>
          </span>
        );
      })}
    </nav>
  );

  return (
    <div className={cn('category-browser', className)}>
      {unknownApplied ? (
        <div className="category-browser__unknown" role="status">
          <span>دستهٔ انتخابی پیدا نشد.</span>
          <button type="button" onClick={() => onApplyCategory(null)}>
            نمایش همه آگهی‌ها
          </button>
        </div>
      ) : null}

      {appliedLocation ? (
        <div className="category-browser__applied">
          <div className="category-browser__applied-main">
            <span className="category-browser__applied-label">
              <Check size={13} aria-hidden="true" />
              دستهٔ فعال
            </span>
            {renderPath(appliedLocation.path, appliedLocation.selected._id, (id) => setBrowseId(id))}
          </div>
          <button
            type="button"
            className="category-browser__all-listings"
            onClick={() => onApplyCategory(null)}
          >
            <ArrowRight size={14} aria-hidden="true" />
            همه آگهی‌ها
          </button>
        </div>
      ) : null}

      {browseLocation ? (
        <div className="category-browser__head">
          <button
            type="button"
            className="category-browser__back"
            onClick={handleBack}
            aria-label="بازگشت یک سطح"
          >
            <ArrowRight size={15} aria-hidden="true" />
          </button>
          {!appliedIsCurrent ? (
            <div className="category-browser__browse-path">
              <button
                type="button"
                className="category-browser__crumb"
                onClick={() => setBrowseId(null)}
              >
                همه دسته‌ها
              </button>
              <span className="category-browser__separator" aria-hidden="true">
                /
              </span>
              {renderPath(browsePath, browseLocation.selected._id, (id) => setBrowseId(id))}
            </div>
          ) : (
            <span className="category-browser__branch-title">{currentBranch?.title}</span>
          )}
        </div>
      ) : null}

      {currentBranch ? (
        <button
          type="button"
          className={cn(
            'category-browser__apply',
            appliedIsCurrent && 'category-browser__apply--active',
          )}
          aria-current={appliedIsCurrent ? 'true' : undefined}
          onClick={() => onApplyCategory(currentBranch._id)}
        >
          {appliedIsCurrent ? <Check size={15} aria-hidden="true" /> : null}
          <span>همه آگهی‌های این دسته</span>
        </button>
      ) : null}

      {children.length ? (
        <ul className={cn('category-browser__list', currentBranch && 'category-browser__list--nested')}>
          {children.map((category) => {
            const hasChildren = categoryHasChildren(category);
            const active = appliedCategoryId === category._id;
            const Icon = getCategoryIcon(category);
            return (
              <li key={category._id}>
                <button
                  type="button"
                  className={cn(
                    'category-browser__item',
                    currentBranch ? 'category-browser__item--child' : 'category-browser__item--root',
                    active && 'category-browser__item--active',
                  )}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => handleCategoryClick(category)}
                >
                  <span className="category-browser__icon" aria-hidden="true">
                    <Icon size={currentBranch ? 15 : 16} />
                  </span>
                  <span className="category-browser__label">
                    {category.title}
                    {hasChildren ? <span className="sr-only"> (دارای زیرشاخه)</span> : null}
                  </span>
                  {hasChildren ? (
                    <ChevronLeft className="category-browser__chevron" size={14} aria-hidden="true" />
                  ) : active ? (
                    <Check className="category-browser__check" size={14} aria-hidden="true" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : currentBranch ? (
        <p className="category-browser__empty">زیرشاخه‌ای برای این دسته ثبت نشده است.</p>
      ) : (
        <p className="category-browser__empty">دسته‌بندی‌ای ثبت نشده است.</p>
      )}
    </div>
  );
}
