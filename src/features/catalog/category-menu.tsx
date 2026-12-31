'use client';

import { ArrowRight, ChevronLeft, House } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { useCategories } from '@/features/catalog/api';
import { cn } from '@/lib/utils/cn';

export function CategoryMenu({ onClose }: { onClose: () => void }) {
  const { data: categories, isLoading, isError, refetch } = useCategories();
  const [selectedRootId, setSelectedRootId] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const selectedRoot =
    categories?.find((category) => category._id === selectedRootId) ?? categories?.[0] ?? null;

  const navigateCategory = (categoryId: string | null) => {
    const params =
      pathname === '/listings'
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();
    if (categoryId) params.set('categoryID', categoryId);
    else params.delete('categoryID');
    params.delete('page');
    const search = params.toString();
    router.push(search ? `/listings?${search}` : '/listings');
    onClose();
  };

  return (
    <>
      <div className="category-overlay" onClick={onClose} aria-hidden="true" />
      <div className="category-menu" role="menu" aria-label="دسته‌بندی‌ها">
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
              <button type="button" className="category-menu__all" onClick={() => navigateCategory(null)}>
                <ArrowRight size={16} aria-hidden="true" />
                همه آگهی ها
              </button>
              <ul className="category-menu__roots">
                {categories.map((category) => (
                  <li key={category._id}>
                    <button
                      type="button"
                      className={cn(
                        'category-menu__root',
                        selectedRoot?._id === category._id && 'category-menu__root--active',
                      )}
                      onMouseEnter={() => setSelectedRootId(category._id)}
                      onFocus={() => setSelectedRootId(category._id)}
                      onClick={() => setSelectedRootId(category._id)}
                    >
                      <span className="category-menu__root-label">
                        <House size={16} aria-hidden="true" />
                        {category.title}
                      </span>
                      <ChevronLeft size={15} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="category-menu__dropdown">
              {selectedRoot ? (
                selectedRoot.subCategories.length ? (
                  selectedRoot.subCategories.map((subCategory) => (
                    <div key={subCategory._id} className="category-menu__column">
                      <button
                        type="button"
                        className="category-menu__column-title"
                        onClick={() => navigateCategory(subCategory._id)}
                      >
                        {subCategory.title}
                      </button>
                      <ul>
                        {subCategory.subCategories.map((leaf) => (
                          <li key={leaf._id}>
                            <button
                              type="button"
                              className="category-menu__leaf"
                              onClick={() => navigateCategory(leaf._id)}
                            >
                              {leaf.title}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                ) : (
                  <p className="category-menu__empty">برای این دسته زیرشاخه‌ای ثبت نشده است.</p>
                )
              ) : null}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
