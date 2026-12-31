import type { Metadata } from 'next';
import Link from 'next/link';

import { SocialLinks } from '@/components/layout/social-links';
import { TrustBadges } from '@/components/layout/trust-badges';
import { HOME_NAV_LINKS, SITE_DESCRIPTION } from '@/config/site';
import { HomeCities } from '@/features/home/home-cities';

export const metadata: Metadata = {
  title: { absolute: 'دیوار | پایگاه خرید و فروش بی‌واسطه' },
  description: SITE_DESCRIPTION,
};

export default function HomePage() {
  return (
    <div className="home-wrapper">
      <nav className="home-nav" aria-label="ناوبری اصلی">
        <Link href="/" aria-label="دیوار - صفحه اصلی">
          <img className="home-nav__logo" src="/images/header/logo.svg" alt="" width={64} height={64} />
        </Link>
        <ul className="home-nav__list">
          {HOME_NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link className="home-nav__link" href={link.href}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <main id="main-content" className="home-main">
        <span className="home-main__lead">دیوار، پایگاه خرید و فروش بی‌واسطه!</span>
        <span className="home-main__description">
          اگه دنبال چیزی هستی، شهرت رو انتخاب کن و تو دسته‌بندی‌ها به دنبالش بگرد. اگر هم می‌خوای چیزی
          بفروشی، چند تا عکس خوب ازش بگیر و آگهیت رو بچسبون به دیوار.
        </span>
        <HomeCities />
      </main>

      <div className="home-socials">
        <div className="home-socials__badges">
          <TrustBadges className="trust-badges--home" />
        </div>
        <div className="home-socials__links">
          <SocialLinks className="home-socials__list" itemClassName="home-socials__link" />
        </div>
      </div>
    </div>
  );
}
