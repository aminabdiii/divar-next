import type { Metadata } from 'next';

import { AdminCategories } from '@/features/admin/admin-categories';

export const metadata: Metadata = { title: 'دسته بندی ها' };

export default function AdminCategoriesPage() {
  return <AdminCategories />;
}
