import type { Metadata } from 'next';

import { AccountPostPreview } from '@/features/account/account-post-preview';

export const metadata: Metadata = {
  title: 'مدیریت آگهی',
};

export default async function AccountPostPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AccountPostPreview postId={id} />;
}
