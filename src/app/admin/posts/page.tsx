import type { Metadata } from 'next';

import { AdminPosts } from '@/features/admin/admin-posts';

export const metadata: Metadata = { title: 'آگهی‌ها' };

export default function AdminPostsPage() {
  return <AdminPosts />;
}
