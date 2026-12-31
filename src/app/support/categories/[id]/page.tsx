import type { Metadata } from 'next';

import { AppShell } from '@/components/layout/app-shell';
import { SupportCategory } from '@/features/support/support-category';

export const metadata: Metadata = {
  title: 'مرکز پشتیبانی دیوار',
};

export default async function SupportCategoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <AppShell variant="support" footer>
      <SupportCategory categoryId={id} />
    </AppShell>
  );
}
