import type { Metadata } from 'next';

import { AdminArticles } from '@/features/admin/admin-articles';

export const metadata: Metadata = { title: 'مقالات' };

export default function AdminArticlesPage() {
  return <AdminArticles />;
}
