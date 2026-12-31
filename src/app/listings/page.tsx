import type { Metadata } from 'next';

import { AppShell } from '@/components/layout/app-shell';
import { ListingsExplorer } from '@/features/posts/listings-explorer';

export const metadata: Metadata = {
  title: 'آگهی‌ها',
  description: 'جستجو و مشاهده آگهی‌های خرید و فروش، خدمات و استخدام در دیوار.',
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const categoryId = firstParam(params.categoryID) ?? null;
  const searchValue = firstParam(params.value) ?? '';

  return (
    <AppShell variant="full" initialSearch={searchValue}>
      <ListingsExplorer categoryId={categoryId} searchValue={searchValue} />
    </AppShell>
  );
}
