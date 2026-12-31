import type { ReactNode } from 'react';

import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader, type HeaderVariant } from '@/components/layout/site-header';

type AppShellProps = {
  variant?: HeaderVariant;
  footer?: boolean;
  initialSearch?: string;
  children: ReactNode;
};

export function AppShell({ variant = 'full', footer = false, initialSearch = '', children }: AppShellProps) {
  return (
    <>
      <SiteHeader variant={variant} initialSearch={initialSearch} />
      {children}
      {footer ? <SiteFooter /> : null}
    </>
  );
}
