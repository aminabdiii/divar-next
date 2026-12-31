'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { HOME_NAV_LINKS } from '@/config/site';
import { useAuthStore } from '@/features/auth/store';
import { UserMenu } from '@/features/auth/user-menu';
import { useUiStore } from '@/features/ui/store';

const HOME_LINKS = HOME_NAV_LINKS.filter((link) => link.href !== '/new');

export function HomeHeader() {
  const token = useAuthStore((state) => state.token);
  const openLogin = useUiStore((state) => state.openLogin);
  const router = useRouter();

  const handleCreate = () => {
    if (token) router.push('/new');
    else openLogin();
  };

  return (
    <header className="home-header">
      <div className="home-header__inner">
        <Link className="home-header__logo" href="/" aria-label="دیوار - صفحه اصلی">
          <img src="/images/header/logo.svg" alt="" width={56} height={56} />
        </Link>

        <nav className="home-header__nav" aria-label="ناوبری اصلی">
          <ul>
            {HOME_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="home-header__actions">
          <UserMenu />
          <button type="button" className="home-header__create" onClick={handleCreate}>
            <Plus size={16} aria-hidden="true" />
            ثبت آگهی
          </button>
        </div>
      </div>

      <nav className="home-header__mobile-nav" aria-label="ناوبری موبایل">
        {HOME_LINKS.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
