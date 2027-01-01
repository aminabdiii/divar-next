import type { Metadata } from 'next';

import { AppShell } from '@/components/layout/app-shell';
import { ListingsExplorer } from '@/features/posts/listings-explorer';
import { parseListingsState } from '@/features/posts/listings-params';

export const metadata: Metadata = {
  title: 'آگهی‌ها',
  description: 'جستجو و مشاهده آگهی‌های خرید و فروش، خدمات و استخدام در دیوار.',
};

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const state = parseListingsState(params);

  return (
    <AppShell variant="full" initialSearch={state.searchValue}>
      <ListingsExplorer state={state} />
    </AppShell>
  );
}
