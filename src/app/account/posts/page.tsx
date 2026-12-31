import type { Metadata } from 'next';

import { AccountPosts } from '@/features/account/account-posts';

export const metadata: Metadata = {
  title: 'دیوار من: آگهی های شخصی شما',
};

export default function AccountPostsPage() {
  return <AccountPosts />;
}
