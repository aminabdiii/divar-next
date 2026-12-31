import Link from 'next/link';

import { SocialLinks } from '@/components/layout/social-links';
import { FOOTER_LINKS } from '@/config/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__wrapper">
          <div className="site-footer__right">
            <Link href="/" className="site-footer__logo-link" aria-label="دیوار - صفحه اصلی">
              <img className="site-footer__logo" src="/images/header/logo.svg" alt="" width={32} height={32} />
            </Link>
            <nav className="site-footer__links" aria-label="پیوندهای پانوشت">
              {FOOTER_LINKS.map((link) => (
                <Link key={link.label} className="site-footer__link" href={link.href}>
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="site-footer__left">
            <SocialLinks className="site-footer__socials" itemClassName="site-footer__social-link" />
          </div>
        </div>
      </div>
    </footer>
  );
}
