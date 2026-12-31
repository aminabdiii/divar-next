import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main-content" className="status-page">
      <div className="status-card">
        <p className="status-card__code">۴۰۴</p>
        <h1>صفحه موردنظر پیدا نشد</h1>
        <p>ممکن است آگهی حذف شده باشد یا نشانی را اشتباه وارد کرده باشید.</p>
        <div className="status-card__actions">
          <Link className="btn btn--primary" href="/listings">
            مشاهده آگهی‌ها
          </Link>
          <Link className="btn btn--outline" href="/">
            صفحه اصلی
          </Link>
        </div>
      </div>
    </main>
  );
}
