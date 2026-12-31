import type { Metadata } from 'next';

import { AccountVerify } from '@/features/account/account-verify';

export const metadata: Metadata = {
  title: 'تایید هویت',
};

export default function AccountVerifyPage() {
  return <AccountVerify />;
}
