import type { Metadata } from 'next';

import { AppShell } from '@/components/layout/app-shell';
import { SupportSearch } from '@/features/support/support-search';

export const metadata: Metadata = {
  title: 'نتایج جستجو - مرکز پشتیبانی دیوار',
};

function firstParam(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? '';
}

export default async function SupportSearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const keyword = firstParam(params.key);
  return (
    <AppShell variant="support" footer>
      <SupportSearch keyword={keyword} />
    </AppShell>
  );
}
