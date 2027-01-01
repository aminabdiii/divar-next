import Link from 'next/link';

import { AppShell } from '@/components/layout/app-shell';

export default function PostNotFound() {
  return (
    <AppShell variant="full" footer>
      <main id="main-content" className="post-main">
        <div className="post-container">
          <div className="status-card status-card--inline">
            <h1>آگهی موردنظر پیدا نشد</h1>
            <p>ممکن است آگهی حذف شده باشد یا دسترسی به آن برای شما مجاز نباشد.</p>
            <Link className="btn btn--primary" href="/listings">
              مشاهده آگهی‌ها
            </Link>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
