'use client';

import { ArrowRight, Check, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { useCategories } from '@/features/catalog/api';
import { getCategoryIcon } from '@/features/catalog/category-icons';
import { locateCategory } from '@/features/catalog/tree';
import {
  categoryListingsHref,
  getCategoryIdFromLocation,
} from '@/features/posts/listings-params';
import { cn } from '@/lib/utils/cn';
import type { Category } from '@/types/api';

function CategoryMenuSubtree({
  categories,
  depth,
  activeId,
  getHref,
  onNavigate,
}: {
  categories: Category[];
  depth: number;
  activeId: string | null;
  getHref: (categoryId: string) => string;
  onNavigate: () => void;
}) {
  return (
    <ul className="category-menu__sublist">
      {categories.map((category) => {
        const hasChildren = (category.subCategories?.length ?? 0) > 0;
        const active = activeId === category._id;
        const indent = { '--menu-depth': Math.min(depth, 2) } as CSSProperties;
        return (
          <li key={category._id}>
            <Link
              href={getHref(category._id)}
              className={cn('category-menu__leaf', active && 'category-menu__leaf--active')}
              style={indent}
              aria-current={active ? 'true' : undefined}
              onClick={onNavigate}
            >
              {active ? <Check size={12} aria-hidden="true" /> : null}
              <span>{category.title}</span>
            </Link>
            {hasChildren ? (
              <CategoryMenuSubtree
                categories={category.subCategories}
                depth={depth + 1}
                activeId={activeId}
                getHref={getHref}
                onNavigate={onNavigate}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function CategoryMenu({ onClose }: { onClose: () => void }) {
  const { data: categories, isLoading, isError, refetch } = useCategories();
  const [selectedRootId, setSelectedRootId] = useState<string | null>(null);
  const [currentCategoryId] = useState<string | null>(() =>
    typeof window === 'undefined'
      ? null
      : getCategoryIdFromLocation(window.location.pathname, window.location.search),
  );
  const pathname = usePathname();
  const dropdownId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const focusedRef = useRef(false);

  const currentLocation =
    currentCategoryId && categories ? locateCategory(categories, currentCategoryId) : null;
  const selectedRoot =
    categories?.find((category) => category._id === selectedRootId) ??
    currentLocation?.root ??
    categories?.[0] ??
    null;

  useEffect(() => {
    if (focusedRef.current || !selectedRoot) return;
    focusedRef.current = true;
    const preferred =
      menuRef.current?.querySelector<HTMLElement>('[data-autofocus]') ??
      menuRef.current?.querySelector<HTMLElement>('a[href], button');
    preferred?.focus({ preventScroll: true });
  }, [selectedRoot]);

  const currentSearch = typeof window === 'undefined' ? '' : window.location.search;
  const getHref = (categoryId: string | null) =>
    categoryListingsHref(categories, pathname, currentSearch, categoryId);

  const activeId = currentLocation?.selected._id ?? null;

  return (
    <>
      <div className="category-overlay" onClick={onClose} aria-hidden="true" />
      <div
        ref={menuRef}
        className="category-menu"
        role="dialog"
        aria-label="دسته‌بندی‌ها"
      >
        {isLoading ? (
          <div className="category-menu__loading" aria-hidden="true">
            <div>
              {Array.from({ length: 8 }, (_, index) => (
                <Skeleton key={index} className="skeleton--menu-row" />
              ))}
            </div>
            <div className="category-menu__loading-grid">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="skeleton--menu-column" />
              ))}
            </div>
          </div>
        ) : isError || !categories?.length ? (
          <div className="category-menu__error">
            <ErrorState
              compact
              message="دریافت دسته‌بندی‌ها انجام نشد."
              onRetry={() => void refetch()}
            />
          </div>
        ) : (
          <section className="category-menu__panel">
            <div className="category-menu__right">
              <Link href={getHref(null)} className="category-menu__all" onClick={onClose}>
                <ArrowRight size={16} aria-hidden="true" />
                همه آگهی‌ها
              </Link>
              <ul className="category-menu__roots">
                {categories.map((category) => {
                  const Icon = getCategoryIcon(category);
                  const selected = selectedRoot?._id === category._id;
                  const isCurrentRoot = currentLocation?.root._id === category._id;
                  return (
                    <li key={category._id}>
                      <Link
                        href={getHref(category._id)}
                        className={cn(
                          'category-menu__root',
                          selected && 'category-menu__root--active',
                        )}
                        aria-expanded={selected}
                        aria-controls={dropdownId}
                        aria-current={isCurrentRoot && activeId === category._id ? 'true' : undefined}
                        data-autofocus={selected ? '' : undefined}
                        onMouseEnter={() => setSelectedRootId(category._id)}
                        onFocus={() => setSelectedRootId(category._id)}
                        onClick={onClose}
                      >
                        <span className="category-menu__root-label">
                          <Icon size={16} aria-hidden="true" />
                          {category.title}
                        </span>
                        <ChevronLeft size={15} aria-hidden="true" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div id={dropdownId} className="category-menu__dropdown">
              {selectedRoot ? (
                <>
                  <div className="category-menu__dropdown-head">
                    <div className="category-menu__dropdown-heading">
                      <span className="category-menu__dropdown-title">{selectedRoot.title}</span>
                      {currentLocation && selectedRoot._id === currentLocation.root._id ? (
                        <span className="category-menu__active-path">
                          {currentLocation.path.map((category, index) => (
                            <span key={category._id} className="category-menu__active-path-item">
                              {index > 0 ? <span aria-hidden="true">/</span> : null}
                              {category.title}
                            </span>
                          ))}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  {selectedRoot.subCategories?.length ? (
                    selectedRoot.subCategories.map((subCategory) => {
                      const active = activeId === subCategory._id;
                      return (
                        <div key={subCategory._id} className="category-menu__column">
                          <Link
                            href={getHref(subCategory._id)}
                            className={cn(
                              'category-menu__column-title',
                              active && 'category-menu__column-title--active',
                            )}
                            aria-current={active ? 'true' : undefined}
                            onClick={onClose}
                          >
                            <span>{subCategory.title}</span>
                            {active ? <Check size={13} aria-hidden="true" /> : null}
                          </Link>
                          {subCategory.subCategories?.length ? (
                            <CategoryMenuSubtree
                              categories={subCategory.subCategories}
                              depth={0}
                              activeId={activeId}
                              getHref={getHref}
                              onNavigate={onClose}
                            />
                          ) : null}
                        </div>
                      );
                    })
                  ) : (
                    <p className="category-menu__empty">برای این دسته زیرشاخه‌ای ثبت نشده است.</p>
                  )}
                </>
              ) : null}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
