import type { Metadata } from 'next';

import { AccountBookmarks } from '@/features/account/account-bookmarks';

export const metadata: Metadata = {
  title: 'آگهی های نشان شده شما در سایت دیوار',
};

export default function AccountBookmarksPage() {
  return <AccountBookmarks />;
}
