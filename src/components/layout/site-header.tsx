'use client';

import { ChevronDown, MapPin, Menu, Plus, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { HeaderSearch } from '@/components/layout/header-search';
import { ErrorState, Skeleton } from '@/components/ui/states';
import { UserMenu } from '@/features/auth/user-menu';
import { CategoryMenu } from '@/features/catalog/category-menu';
import { CategoryNavigator } from '@/features/catalog/category-navigator';
import { useCategories } from '@/features/catalog/api';
import { useCityStore } from '@/features/cities/store';
import { useAuthStore } from '@/features/auth/store';
import { useUiStore } from '@/features/ui/store';
import {
  categoryListingsHref,
  getCategoryIdFromLocation,
} from '@/features/posts/listings-params';

export type HeaderVariant = 'full' | 'account' | 'plain' | 'support' | 'minimal';

const MOBILE_LINKS = [
  { href: '/about', label: 'درباره دیوار' },
  { href: '/download', label: 'دریافت برنامه' },
  { href: '/contact', label: 'ارتباط با ما' },
  { href: '/support', label: 'پشتیبانی' },
];

export function SiteHeader({
  variant = 'full',
  initialSearch = '',
}: {
  variant?: HeaderVariant;
  initialSearch?: string;
}) {
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileCategoryId, setMobileCategoryId] = useState<string | null>(null);
  const mobilePanelRef = useRef<HTMLDivElement>(null);
  const categoryButtonRef = useRef<HTMLButtonElement>(null);
  const cities = useCityStore((state) => state.cities);
  const openCityModal = useUiStore((state) => state.openCityModal);
  const openLogin = useUiStore((state) => state.openLogin);
  const token = useAuthStore((state) => state.token);
  const router = useRouter();
  const pathname = usePathname();
  const {
    data: categories,
    isLoading: categoriesLoading,
    isError: categoriesError,
    refetch: refetchCategories,
  } = useCategories();

  const cityTitle =
    cities.length === 1 ? (cities[0]?.name ?? 'تهران') : `${cities.length.toLocaleString('fa-IR')} شهر`;
  const showCity = variant === 'full' || variant === 'account' || variant === 'plain';
  const showCategory = variant === 'full';
  const showSearch = variant === 'full';
  const showSupportLink = variant !== 'minimal';
  const showCreate = variant === 'full' || variant === 'account' || variant === 'minimal';

  useEffect(() => {
    if (!mobileOpen) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!categoryOpen) return;
    const trigger = categoryButtonRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setCategoryOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      trigger?.focus({ preventScroll: true });
    };
  }, [categoryOpen]);

  const handleCreate = () => {
    setCategoryOpen(false);
    setMobileOpen(false);
    if (token) router.push('/new');
    else openLogin();
  };

  const openMobileMenu = () => {
    setMobileCategoryId(getCategoryIdFromLocation(pathname, window.location.search));
    setMobileOpen(true);
  };

  const goToCategory = (categoryId: string | null) => {
    setMobileOpen(false);
    const href = categoryListingsHref(categories, pathname, window.location.search, categoryId);
    router.push(href);
  };

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <div className="site-header__right">
          <Link className="site-header__logo-link" href="/listings" aria-label="دیوار - آگهی‌ها">
            <img className="site-header__logo" src="/images/header/logo.svg" alt="" width={48} height={48} />
          </Link>

          {showCity ? (
            <button type="button" className="site-header__city" onClick={openCityModal}>
              <MapPin size={17} aria-hidden="true" />
              <span>{cityTitle}</span>
            </button>
          ) : null}

          {showCategory ? (
            <div className="site-header__category">
              <button
                ref={categoryButtonRef}
                type="button"
                className="site-header__category-button"
                onClick={() => setCategoryOpen((value) => !value)}
                aria-haspopup="true"
                aria-expanded={categoryOpen}
              >
                <span>دسته‌ها</span>
                <ChevronDown size={15} aria-hidden="true" />
              </button>
              {categoryOpen ? <CategoryMenu onClose={() => setCategoryOpen(false)} /> : null}
            </div>
          ) : null}

          {showSearch ? (
            <HeaderSearch
              key={`desktop-${initialSearch}`}
              initialValue={initialSearch}
              className="site-header__search"
              inputId="global_search_input"
            />
          ) : null}
        </div>

        <div className="site-header__left">
          <UserMenu />
          {showSupportLink ? (
            <Link className="site-header__link" href="/support">
              پشتیبانی
            </Link>
          ) : null}
          {showCreate ? (
            <button type="button" className="site-header__create" onClick={handleCreate}>
              <Plus size={16} aria-hidden="true" />
              ثبت آگهی
            </button>
          ) : null}
          <button
            type="button"
            className="site-header__menu-button"
            onClick={openMobileMenu}
            aria-label="باز کردن منو"
            aria-expanded={mobileOpen}
            aria-controls="site-mobile-menu"
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </div>

      {mobileOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              id="site-mobile-menu"
              className="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="منوی اصلی"
            >
              <div className="mobile-menu__overlay" onClick={() => setMobileOpen(false)} aria-hidden="true" />
              <div className="mobile-menu__panel" ref={mobilePanelRef}>
                <div className="mobile-menu__header">
                  <span>منوی دیوار</span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="بستن منو"
                    autoFocus
                  >
                    <X size={22} aria-hidden="true" />
                  </button>
                </div>
            {showSearch ? (
              <HeaderSearch
                key={`mobile-${initialSearch}`}
                initialValue={initialSearch}
                className="mobile-menu__search"
                inputId="mobile_global_search_input"
              />
            ) : null}
            {showCreate ? (
              <button type="button" className="mobile-menu__create" onClick={handleCreate}>
                <Plus size={18} aria-hidden="true" />
                ثبت آگهی
              </button>
            ) : null}
            <nav className="mobile-menu__nav" aria-label="پیوندهای موبایل">
              <Link href="/listings" onClick={() => setMobileOpen(false)}>
                همه آگهی‌ها
              </Link>
              {MOBILE_LINKS.map((link) => (
                <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}>
                  {link.label}
                </Link>
              ))}
            </nav>
            {showCategory ? (
              <div className="mobile-menu__categories">
                <p>دسته‌بندی‌ها</p>
                {categoriesLoading ? (
                  <div className="mobile-menu__categories-skeleton" aria-hidden="true">
                    {Array.from({ length: 4 }, (_, index) => (
                      <Skeleton key={index} className="skeleton--category-row" />
                    ))}
                  </div>
                ) : categoriesError ? (
                  <ErrorState
                    compact
                    message="دریافت دسته‌بندی‌ها انجام نشد."
                    onRetry={() => void refetchCategories()}
                  />
                ) : categories?.length ? (
                  <CategoryNavigator
                    categories={categories}
                    appliedCategoryId={mobileCategoryId}
                    onApplyCategory={goToCategory}
                  />
                ) : (
                  <p className="mobile-menu__categories-empty">دسته‌بندی‌ای ثبت نشده است.</p>
                )}
              </div>
            ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}
