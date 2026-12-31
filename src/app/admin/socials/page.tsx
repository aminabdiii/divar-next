import type { Metadata } from 'next';

import { AdminSocials } from '@/features/admin/admin-socials';

export const metadata: Metadata = { title: 'شبکه های اجتماعی' };

export default function AdminSocialsPage() {
  return <AdminSocials />;
}
