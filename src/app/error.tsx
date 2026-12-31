'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unexpected page error:', error.name);
  }, [error]);

  return (
    <main id="main-content" className="status-page">
      <div className="status-card" role="alert">
        <p className="status-card__code">خطا</p>
        <h1>مشکلی در نمایش این صفحه پیش آمد</h1>
        <p>لطفاً دوباره تلاش کنید. اگر مشکل ادامه داشت، صفحه را دوباره بارگذاری کنید.</p>
        <div className="status-card__actions">
          <button type="button" className="btn btn--primary" onClick={reset}>
            تلاش دوباره
          </button>
          <Link className="btn btn--outline" href="/">
            صفحه اصلی
          </Link>
        </div>
      </div>
    </main>
  );
}
