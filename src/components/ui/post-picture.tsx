import { ImageOff } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

type PostPictureProps = {
  src?: string | null;
  alt?: string;
  className?: string;
  width?: number;
  height?: number;
  loading?: 'eager' | 'lazy';
};

/**
 * Shared media surface for listings. Renders a designed, on-brand placeholder
 * when a listing has no photo instead of a broken or unrelated empty box.
 */
export function PostPicture({
  src,
  alt = '',
  className,
  width = 640,
  height = 480,
  loading = 'lazy',
}: PostPictureProps) {
  if (!src) {
    return (
      <span
        className={cn('post-picture post-picture--empty', className)}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        <span className="post-picture__placeholder">
          <ImageOff size={26} strokeWidth={1.6} aria-hidden="true" />
          <span>بدون عکس</span>
        </span>
      </span>
    );
  }

  return (
    <span className={cn('post-picture', className)}>
      <img src={src} alt={alt} width={width} height={height} loading={loading} />
    </span>
  );
}
