'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  History,
  LogOut,
  NotebookPen,
  ShieldCheck,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { SiteHeader } from '@/components/layout/site-header';
import { SocialLinks } from '@/components/layout/social-links';
import { useDialog } from '@/components/ui/alert-dialog';
import { PageLoader } from '@/components/ui/states';
import { useAuthStore } from '@/features/auth/store';
import { cn } from '@/lib/utils/cn';

const ACCOUNT_LINKS = [
  { href: '/account/verify', label: 'تایید هویت', icon: ShieldCheck },
  { href: '/account/posts', label: 'آگهی های من', icon: NotebookPen },
  { href: '/account/bookmarks', label: 'نشان ها', icon: Bookmark },
  { href: '/account/notes', label: 'یادداشت ها', icon: NotebookPen },
  { href: '/account/recent', label: 'بازدید های اخیر', icon: History },
];

function AccountSidebar() {
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const dialog = useDialog();

  const handleLogout = async () => {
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

  return (
    <aside className="account-sidebar" aria-label="منوی حساب کاربری">
      <div className="account-sidebar__user">
        <span className="account-sidebar__avatar" aria-hidden="true">
          <User size={20} />
        </span>
        <div>
          <div className="account-sidebar__user-title">کاربر دیوار</div>
          <p className="account-sidebar__phone">تلفن {user?.phone ?? '…'}</p>
        </div>
      </div>

      <nav aria-label="بخش‌های حساب کاربری">
        <ul className="account-sidebar__menu">
          {ACCOUNT_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href === '/account/posts' && pathname.startsWith('/account/posts/'));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn('account-sidebar__link', active && 'account-sidebar__link--active')}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={17} aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <button type="button" className="account-sidebar__logout" onClick={() => void handleLogout()}>
        <LogOut size={17} aria-hidden="true" />
        خروج
      </button>

      <nav className="account-sidebar__links" aria-label="پیوندهای مفید">
        <Link href="/about">درباره دیوار</Link>
        <Link href="/download">دریافت برنامه</Link>
        <Link href="/support">پشتیبانی و قوانین</Link>
      </nav>

      <SocialLinks className="account-sidebar__socials" itemClassName="account-sidebar__social-link" />
    </aside>
  );
}

export function AccountShell({ children }: { children: ReactNode }) {
  const hydrated = useAuthStore((state) => state.hydrated);
  const token = useAuthStore((state) => state.token);
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !token) router.replace('/listings');
  }, [hydrated, token, router]);

  const ready = hydrated && Boolean(token);

  return (
    <>
      <SiteHeader variant="account" />
      <main id="main-content" className="account-main">
        {ready ? (
          <div className="account-layout">
            <AccountSidebar />
            <section className="account-content">{children}</section>
          </div>
        ) : (
          <PageLoader />
        )}
      </main>
    </>
  );
}
