import type { Metadata } from 'next';

import { AppShell } from '@/components/layout/app-shell';
import { SupportHome } from '@/features/support/support-home';

export const metadata: Metadata = {
  title: 'مرکز پشتیبانی دیوار',
  description: 'پاسخ پرسش‌های پرتکرار و راهنمای استفاده از دیوار در مرکز پشتیبانی.',
};

export default function SupportPage() {
  return (
    <AppShell variant="support" footer>
      <SupportHome />
    </AppShell>
  );
}
