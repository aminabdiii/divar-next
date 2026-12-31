'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  ChevronDown,
  History,
  LogIn,
  LogOut,
  NotebookPen,
  ShieldCheck,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import { useDialog } from '@/components/ui/alert-dialog';
import { useAuthStore } from '@/features/auth/store';
import { useUiStore } from '@/features/ui/store';
import { cn } from '@/lib/utils/cn';

export function UserMenu({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const openLogin = useUiStore((state) => state.openLogin);
  const dialog = useDialog();
  const router = useRouter();
  const queryClient = useQueryClient();
  const signedIn = Boolean(token);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('touchstart', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('touchstart', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    const confirmed = await dialog.confirm({
      title: 'آیا از خروج اطمینان دارید؟',
      confirmLabel: 'بله',
      cancelLabel: 'خیر',
      tone: 'warning',
    });
    if (!confirmed) return;
    clearSession();
    queryClient.clear();
    await dialog.alert({
      title: 'با موفقیت خارج شدید',
      tone: 'success',
      buttonLabel: 'رفتن به صفحه اصلی',
    });
    router.push('/');
  };

  const showLogin = () => {
    setOpen(false);
    openLogin();
  };

  return (
    <div className="header-dropdown" ref={containerRef}>
      <button
        type="button"
        className={cn('header-user-button', compact && 'header-user-button--compact')}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <User size={18} aria-hidden="true" />
        {!compact ? <span>دیوار من</span> : <span className="sr-only">دیوار من</span>}
        {!compact ? <ChevronDown size={14} aria-hidden="true" /> : null}
      </button>

      {open ? (
        <ul className="header-dropdown__menu" role="menu">
          {signedIn ? (
            <>
              <li role="none">
                <Link
                  role="menuitem"
                  className="header-dropdown__item header-dropdown__account"
                  href={user?.role === 'ADMIN' ? '/admin' : '/account/posts'}
                  onClick={() => setOpen(false)}
                >
                  <LogIn size={16} aria-hidden="true" />
                  <span>
                    <strong>کاربر دیوار</strong>
                    <small>تلفن {user?.phone ?? '…'}</small>
                  </span>
                </Link>
              </li>
              <li role="none">
                <Link
                  role="menuitem"
                  className="header-dropdown__item"
                  href="/account/verify"
                  onClick={() => setOpen(false)}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  تایید هویت
                </Link>
              </li>
              <li role="none">
                <Link
                  role="menuitem"
                  className="header-dropdown__item"
                  href="/account/bookmarks"
                  onClick={() => setOpen(false)}
                >
                  <Bookmark size={16} aria-hidden="true" />
                  نشان‌ها
                </Link>
              </li>
              <li role="none">
                <Link
                  role="menuitem"
                  className="header-dropdown__item"
                  href="/account/notes"
                  onClick={() => setOpen(false)}
                >
                  <NotebookPen size={16} aria-hidden="true" />
                  یادداشت‌ها
                </Link>
              </li>
              <li role="none">
                <button
                  role="menuitem"
                  type="button"
                  className="header-dropdown__item header-dropdown__item--button"
                  onClick={handleLogout}
                >
                  <LogOut size={16} aria-hidden="true" />
                  خروج
                </button>
              </li>
            </>
          ) : (
            <>
              <li role="none">
                <button
                  role="menuitem"
                  type="button"
                  className="header-dropdown__item header-dropdown__item--button"
                  onClick={showLogin}
                >
                  <LogIn size={16} aria-hidden="true" />
                  ورود
                </button>
              </li>
              <li role="none">
                <button
                  role="menuitem"
                  type="button"
                  className="header-dropdown__item header-dropdown__item--button"
                  onClick={showLogin}
                >
                  <Bookmark size={16} aria-hidden="true" />
                  نشان‌ها
                </button>
              </li>
              <li role="none">
                <button
                  role="menuitem"
                  type="button"
                  className="header-dropdown__item header-dropdown__item--button"
                  onClick={showLogin}
                >
                  <NotebookPen size={16} aria-hidden="true" />
                  یادداشت‌ها
                </button>
              </li>
              <li role="none">
                <button
                  role="menuitem"
                  type="button"
                  className="header-dropdown__item header-dropdown__item--button"
                  onClick={showLogin}
                >
                  <History size={16} aria-hidden="true" />
                  بازدیدهای اخیر
                </button>
              </li>
            </>
          )}
        </ul>
      ) : null}
    </div>
  );
}
