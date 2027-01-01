'use client';

import type { CSSProperties, ReactNode } from 'react';

import { ErrorState, Skeleton } from '@/components/ui/states';
import { cn } from '@/lib/utils/cn';

export type AdminTableColumn = {
  key: string;
  label: ReactNode;
  className?: string;
  align?: 'start' | 'center' | 'end';
};

type AdminTableProps = {
  caption: string;
  columns: AdminTableColumn[];
  children: ReactNode;
  compact?: boolean;
  minWidth?: number;
  busy?: boolean;
  className?: string;
};

export function AdminTable({
  caption,
  columns,
  children,
  compact = false,
  minWidth,
  busy = false,
  className,
}: AdminTableProps) {
  const style = minWidth
    ? ({ '--admin-table-min-width': `${minWidth}px` } as CSSProperties)
    : undefined;

  return (
    <div
      className={cn('admin-table-shell', busy && 'admin-table-shell--busy')}
      aria-busy={busy || undefined}
    >
      {busy ? (
        <span className="sr-only" role="status">
          در حال به‌روزرسانی فهرست…
        </span>
      ) : null}
      <div className={cn('admin-table-wrap', compact && 'admin-table-wrap--compact')}>
        <table className={cn('admin-table', compact && 'admin-table--compact', className)} style={style}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    column.className,
                    column.align && `admin-table__col--${column.align}`,
                  )}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminToolbar({
  children,
  label,
  className,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn('admin-toolbar', className)}
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      {children}
    </div>
  );
}

type TableStateProps = {
  colSpan: number;
  kind: 'loading' | 'empty' | 'filtered' | 'error';
  message?: string;
  onRetry?: () => void;
  rows?: number;
  action?: ReactNode;
  compact?: boolean;
};

export function TableState({
  colSpan,
  kind,
  message,
  onRetry,
  rows = 5,
  action,
  compact = false,
}: TableStateProps) {
  if (kind === 'loading') {
    return (
      <>
        {Array.from({ length: rows }, (_, index) => (
          <tr key={index} className="admin-table__loading-row" aria-hidden="true">
            <td colSpan={colSpan}>
              <Skeleton
                className={cn(
                  'admin-table__skeleton',
                  compact && 'admin-table__skeleton--compact',
                )}
              />
            </td>
          </tr>
        ))}
      </>
    );
  }

  if (kind === 'error') {
    return (
      <tr className="admin-table__state-row">
        <td colSpan={colSpan} className="admin-table__state-cell">
          <ErrorState
            compact
            message={message ?? 'دریافت اطلاعات انجام نشد.'}
            onRetry={onRetry}
          />
        </td>
      </tr>
    );
  }

  return (
    <tr className="admin-table__state-row">
      <td colSpan={colSpan} className="admin-table__state-cell">
        <div className="admin-table-state" role="status">
          <p>
            {message ??
              (kind === 'filtered'
                ? 'نتیجه‌ای با این فیلتر پیدا نشد.'
                : 'هنوز موردی ثبت نشده است.')}
          </p>
          {action ? <div className="admin-table-state__action">{action}</div> : null}
        </div>
      </td>
    </tr>
  );
}
