'use client';

import { ImageOff, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react';

import { postStatusMeta } from '@/lib/utils/format';
import { mediaUrl } from '@/lib/utils/media';
import { cn } from '@/lib/utils/cn';
import type { PostStatus, UserRole } from '@/types/api';

function AdminThumb({ src, alt = '' }: { src?: string | null; alt?: string }) {
  const resolved = mediaUrl(src);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const failed = Boolean(resolved) && failedSrc === resolved;

  if (!resolved || failed) {
    return (
      <span
        className="admin-thumb admin-thumb--fallback"
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        <ImageOff size={18} strokeWidth={1.6} aria-hidden="true" />
      </span>
    );
  }

  return (
    <span className="admin-thumb">
      <img
        src={resolved}
        alt={alt}
        width={42}
        height={42}
        loading="lazy"
        onError={() => setFailedSrc(resolved)}
      />
    </span>
  );
}

export function EntityCell({
  title,
  subtitle,
  href,
  image,
  titleTitle,
  clampTitle = false,
  compact = false,
  className,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  href?: string;
  image?: { src?: string | null; alt?: string } | null;
  titleTitle?: string;
  clampTitle?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const titleClassName = cn(
    'admin-entity__title',
    href && 'admin-entity__title--link',
    clampTitle && 'admin-entity__title--clamp',
  );

  return (
    <div className={cn('admin-entity', compact && 'admin-entity--compact', className)}>
      {image ? <AdminThumb src={image.src} alt={image.alt ?? ''} /> : null}
      <div className="admin-entity__body">
        {href ? (
          <Link href={href} className={titleClassName} title={titleTitle}>
            {title}
          </Link>
        ) : (
          <span className={titleClassName} title={titleTitle}>
            {title}
          </span>
        )}
        {subtitle ? <div className="admin-entity__subtitle">{subtitle}</div> : null}
      </div>
    </div>
  );
}

export function LtrText({
  children,
  className,
  title,
  truncate = false,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
  truncate?: boolean;
}) {
  return (
    <span
      dir="ltr"
      className={cn('admin-ltr', truncate && 'admin-ltr--truncate', className)}
      title={title}
    >
      {children}
    </span>
  );
}

const POST_STATUS_TONE: Record<PostStatus, 'success' | 'warning' | 'danger'> = {
  published: 'success',
  pending: 'warning',
  rejected: 'danger',
};

export function StatusBadge({ status }: { status: PostStatus }) {
  const meta = postStatusMeta[status] ?? postStatusMeta.pending;
  const tone = POST_STATUS_TONE[status] ?? 'warning';
  return <span className={cn('badge', `badge--${tone}`)}>{meta.label}</span>;
}

export function IdentityBadge({ verified }: { verified: boolean }) {
  return (
    <span className={cn('badge', verified ? 'badge--success' : 'badge--danger')}>
      {verified ? 'تایید شده' : 'تایید نشده'}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const isAdmin = role === 'ADMIN';
  return (
    <span className={cn('badge', isAdmin ? 'admin-role-badge--admin' : 'badge--neutral')}>
      {isAdmin ? 'ادمین' : 'کاربر'}
    </span>
  );
}

export function RowActions({
  children,
  danger,
  label,
}: {
  children?: ReactNode;
  danger?: ReactNode;
  label?: string;
}) {
  return (
    <div
      className="admin-row-actions"
      role={label ? 'group' : undefined}
      aria-label={label}
    >
      {children ? <div className="admin-row-actions__primary">{children}</div> : null}
      {danger ? (
        <>
          <span className="admin-row-actions__divider" aria-hidden="true" />
          <div className="admin-row-actions__danger">{danger}</div>
        </>
      ) : null}
    </div>
  );
}

type AdminActionButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  danger?: boolean;
  pending?: boolean;
};

export function AdminActionButton({
  danger = false,
  pending = false,
  disabled,
  className,
  children,
  ...props
}: AdminActionButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        'admin-action-btn',
        danger && 'admin-action-btn--danger',
        pending && 'admin-action-btn--pending',
        className,
      )}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      {...props}
    >
      {pending ? (
        <LoaderCircle size={14} className="admin-action-btn__spinner" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
}
