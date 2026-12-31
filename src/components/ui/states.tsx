import { AlertCircle, LoaderCircle, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

export function Spinner({ className, label = 'در حال بارگذاری' }: { className?: string; label?: string }) {
  return (
    <span className={cn('spinner', className)} role="status" aria-label={label}>
      <LoaderCircle size={22} aria-hidden="true" />
    </span>
  );
}

export function PageLoader({ label = 'در حال بارگذاری…' }: { label?: string }) {
  return (
    <div className="page-loader" role="status">
      <span className="page-loader__spinner" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <span className={cn('skeleton', className)} aria-hidden="true" />;
}

export function ErrorState({
  message = 'بارگذاری اطلاعات انجام نشد.',
  onRetry,
  className,
  compact = false,
}: {
  message?: string;
  onRetry?: () => void;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn('error-state', compact && 'error-state--compact', className)} role="alert">
      <AlertCircle size={compact ? 20 : 28} aria-hidden="true" />
      <p>{message}</p>
      {onRetry ? (
        <button type="button" className="btn btn--outline btn--sm" onClick={onRetry}>
          <RefreshCw size={14} aria-hidden="true" />
          تلاش دوباره
        </button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  image,
  title,
  children,
  className,
}: {
  image?: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('empty-state', className)}>
      {image ? <img src={image} alt="" width={200} height={200} /> : null}
      <p>{title}</p>
      {children}
    </div>
  );
}
