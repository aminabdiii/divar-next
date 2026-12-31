import type { Metadata } from 'next';

import { AccountNotes } from '@/features/account/account-notes';

export const metadata: Metadata = {
  title: 'یادداشت های شما در سایت دیوار',
};

export default function AccountNotesPage() {
  return <AccountNotes />;
}
