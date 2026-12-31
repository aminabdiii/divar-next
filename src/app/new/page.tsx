import type { Metadata } from 'next';

import { AppShell } from '@/components/layout/app-shell';
import { CategoryChooser } from '@/features/post-creation/category-chooser';

export const metadata: Metadata = {
  title: 'ثبت آگهی در دیوار',
  description: 'دسته‌بندی مناسب را انتخاب کنید و آگهی خود را در دیوار ثبت کنید.',
};

export default function NewPostPage() {
  return (
    <AppShell variant="plain">
      <CategoryChooser />
    </AppShell>
  );
}
