import { MessageCircle } from 'lucide-react';
import Link from 'next/link';

import { calculateRelativeTime, formatPrice } from '@/lib/utils/format';
import { mediaUrl, NO_PICTURE } from '@/lib/utils/media';
import type { PostSummary } from '@/types/api';

export function PostCard({ post }: { post: PostSummary }) {
  const href = `/listings/${post._id}`;
  const condition = post.dynamicFields?.[0]?.data;
  const image = post.pics?.[0];

  return (
    <article className="product-card">
      <div className="product-card__right">
        <h3 className="product-card__title">
          <Link className="product-card__link" href={href}>
            {post.title}
          </Link>
        </h3>
        <div className="product-card__meta">
          {typeof condition === 'string' && condition ? (
            <span className="product-card__condition">{condition}</span>
          ) : null}
          <span className="product-card__price">{formatPrice(post.price)}</span>
          <span className="product-card__time">{calculateRelativeTime(post.createdAt)}</span>
        </div>
      </div>
      <div className="product-card__left">
        <MessageCircle className="product-card__icon" size={16} aria-hidden="true" />
        <Link href={href} className="product-card__image-link" tabIndex={-1} aria-hidden="true">
          <img
            className="product-card__img"
            src={image ? mediaUrl(image.path) : NO_PICTURE}
            alt=""
            width={136}
            height={136}
            loading="lazy"
          />
        </Link>
      </div>
    </article>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <div className="product-card__right">
        <span className="skeleton skeleton--title" />
        <span className="skeleton skeleton--line" />
        <span className="skeleton skeleton--line skeleton--short" />
      </div>
      <span className="skeleton skeleton--image" />
    </div>
  );
}
