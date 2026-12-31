import type { Metadata } from 'next';

import { AccountRecent } from '@/features/account/account-recent';

export const metadata: Metadata = {
  title: 'بازدیدهای اخیر',
};

export default function AccountRecentPage() {
  return <AccountRecent />;
}
