'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  ExternalLink,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Tag,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';

import { useDialog } from '@/components/ui/alert-dialog';
import { PageLoader } from '@/components/ui/states';
import { useAuthStore } from '@/features/auth/store';
import { cn } from '@/lib/utils/cn';

const ADMIN_LINKS = [
  { href: '/admin', label: 'داشبورد', icon: LayoutDashboard },
  { href: '/admin/users', label: 'کاربران', icon: Users },
  { href: '/admin/posts', label: 'آگهی‌ها', icon: FileText },
  { href: '/admin/articles', label: 'مقالات', icon: Newspaper },
  { href: '/admin/categories', label: 'دسته‌بندی‌ها', icon: Tag },
  { href: '/admin/socials', label: 'شبکه‌های اجتماعی', icon: Globe },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const hydrated = useAuthStore((state) => state.hydrated);
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const clearSession = useAuthStore((state) => state.clearSession);
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const dialog = useDialog();

  const ready = hydrated && Boolean(token) && user?.role === 'ADMIN';

  useEffect(() => {
    if (hydrated && !ready) router.replace('/listings');
  }, [hydrated, ready, router]);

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

  if (!ready) {
    return (
      <div className="admin-loading">
        <PageLoader />
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar" aria-label="منوی پنل مدیریت">
        <div className="admin-sidebar__brand">
          <div>
            <p>پنل مدیریت</p>
            <img src="/images/main/icon.PNG" alt="" width={40} height={40} />
          </div>
          <div className="admin-sidebar__phone">
            <span>{user?.phone}</span>
          </div>
        </div>
        <nav aria-label="بخش‌های پنل مدیریت">
          <ul className="admin-sidebar__menu">
            {ADMIN_LINKS.map((item) => {
              const Icon = item.icon;
              const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn('admin-sidebar__link', active && 'admin-sidebar__link--active')}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <div className="admin-content">
        <div className="admin-topbar">
          <Link href="/listings" className="admin-topbar__site-link">
            <ExternalLink size={15} aria-hidden="true" />
            بازگشت به سایت
          </Link>
          <button type="button" className="admin-logout" onClick={() => void handleLogout()}>
            <LogOut size={16} aria-hidden="true" />
            خروج از حساب
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
