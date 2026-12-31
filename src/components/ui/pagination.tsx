'use client';

import { cn } from '@/lib/utils/cn';

type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
  label?: string;
};

function pageItems(page: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 9) return Array.from({ length: totalPages }, (_, index) => index + 1);
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((item) => item >= 1 && item <= totalPages).sort((a, b) => a - b);
  const result: Array<number | 'ellipsis'> = [];
  sorted.forEach((item, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined && item - previous > 1) result.push('ellipsis');
    result.push(item);
  });
  return result;
}

export function Pagination({ page, totalPages, onChange, className, label = 'صفحه‌بندی' }: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label={label} className={cn('pagination', className)}>
      <ul className="pagination__list">
        {pageItems(page, totalPages).map((item, index) =>
          item === 'ellipsis' ? (
            <li key={`ellipsis-${index}`} className="pagination__ellipsis" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={item} className={cn(item === page && 'active')}>
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-label={`صفحه ${item}`}
                aria-current={item === page ? 'page' : undefined}
              >
                {item.toLocaleString('fa-IR')}
              </button>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
