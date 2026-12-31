import type { Metadata } from 'next';

import { AppShell } from '@/components/layout/app-shell';
import { RegisterPost } from '@/features/post-creation/register-post';

export const metadata: Metadata = {
  title: 'ثبت آگهی در دیوار',
  description: 'مشخصات آگهی خود را تکمیل کنید و آن را در دیوار ثبت کنید.',
};

export default async function RegisterPostPage({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  const { categoryId } = await params;
  return (
    <AppShell variant="plain">
      <RegisterPost categoryId={categoryId} />
    </AppShell>
  );
}
