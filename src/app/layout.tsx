import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';

import { AppProviders } from '@/components/providers/app-providers';
import { SITE_DESCRIPTION, SITE_NAME } from '@/config/site';

import './globals.css';

const iranSans = localFont({
  src: [
    { path: '../assets/fonts/IRANSansX-Regular.woff2', weight: '400', style: 'normal' },
    { path: '../assets/fonts/IRANSansX-Medium.woff2', weight: '500', style: 'normal' },
    { path: '../assets/fonts/IRANSansX-DemiBold.woff2', weight: '600', style: 'normal' },
    { path: '../assets/fonts/IRANSansX-Bold.woff2', weight: '700', style: 'normal' },
    { path: '../assets/fonts/IRANSansX-ExtraBold.woff2', weight: '800', style: 'normal' },
  ],
  variable: '--font-iransans',
  display: 'swap',
  fallback: ['Tahoma', 'Arial', 'sans-serif'],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${SITE_NAME} | پایگاه خرید و فروش بی‌واسطه`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    locale: 'fa_IR',
    siteName: SITE_NAME,
    title: `${SITE_NAME} | پایگاه خرید و فروش بی‌واسطه`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: 'summary',
    title: `${SITE_NAME} | پایگاه خرید و فروش بی‌واسطه`,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#b02a1e',
  interactiveWidget: 'resizes-content',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={iranSans.variable}>
      <body>
        <a className="skip-link" href="#main-content">
          رفتن به محتوای اصلی
        </a>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
