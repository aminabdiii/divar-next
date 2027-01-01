import { Clock3, MapPin, MessageCircle } from 'lucide-react';
import Link from 'next/link';

import { PostPicture } from '@/components/ui/post-picture';
import { calculateRelativeTime, formatPrice } from '@/lib/utils/format';
import { mediaUrl } from '@/lib/utils/media';
import type { PostSummary } from '@/types/api';

export function PostCard({ post }: { post: PostSummary }) {
  const href = `/listings/${post._id}`;
  const condition = post.dynamicFields?.[0]?.data;
  const image = post.pics?.[0];
  const location = [post.city?.name, post.neighborhood?.name].filter(Boolean).join('، ');

  return (
    <article className={image ? 'product-card' : 'product-card product-card--no-image'}>
      <Link href={href} className="product-card__media" tabIndex={-1} aria-hidden="true">
        <PostPicture
          src={image ? mediaUrl(image.path) : null}
          className="product-card__img"
          width={480}
          height={360}
        />
        {typeof condition === 'string' && condition ? (
          <span className="product-card__condition">{condition}</span>
        ) : null}
        {post.exchange ? <span className="product-card__exchange">معاوضه</span> : null}
      </Link>

      <div className="product-card__body">
        <h3 className="product-card__title">
          <Link className="product-card__link" href={href}>
            {post.title}
          </Link>
        </h3>

        <div className="product-card__meta">
          <span className="product-card__price">{formatPrice(post.price)}</span>
          <span className="product-card__time">
            <Clock3 size={13} aria-hidden="true" />
            {calculateRelativeTime(post.createdAt)}
          </span>
        </div>

        <div className="product-card__foot">
          <span className="product-card__location">
            <MapPin size={14} aria-hidden="true" />
            {location || 'ایران'}
          </span>
          <span className="product-card__chat" aria-hidden="true">
            <MessageCircle size={15} />
          </span>
        </div>
      </div>
    </article>
  );
}

export function PostCardSkeleton() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <span className="skeleton product-card__img" />
      <div className="product-card__body">
        <span className="skeleton skeleton--title" />
        <span className="skeleton skeleton--line" />
        <span className="skeleton skeleton--line skeleton--short" />
      </div>
    </div>
  );
}
