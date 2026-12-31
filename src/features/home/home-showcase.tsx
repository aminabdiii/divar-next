'use client';

import { ArrowLeft, MapPin, MessageCircle, Plus, ShieldCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { PostPicture } from '@/components/ui/post-picture';
import { Skeleton } from '@/components/ui/states';
import { useAuthStore } from '@/features/auth/store';
import { usePosts } from '@/features/posts/api';
import { useUiStore } from '@/features/ui/store';
import { calculateRelativeTime, formatPrice } from '@/lib/utils/format';
import { mediaUrl } from '@/lib/utils/media';

export function HomeShowcase() {
  const { data, isLoading } = usePosts({ page: 1, limit: 1 });
  const post = data?.posts?.[0];
  const token = useAuthStore((state) => state.token);
  const openLogin = useUiStore((state) => state.openLogin);
  const router = useRouter();

  const handleCreate = () => {
    if (token) router.push('/new');
    else openLogin();
  };

  return (
    <aside className="home-showcase" aria-label="تازه‌ترین آگهی دیوار">
      <div className="home-showcase__frame">
        <span className="home-showcase__pattern" aria-hidden="true" />

        {isLoading ? (
          <div className="home-showcase__card home-showcase__card--loading" aria-hidden="true">
            <Skeleton className="home-showcase__picture" />
            <div className="home-showcase__body">
              <Skeleton className="skeleton--line skeleton--short" />
              <Skeleton className="skeleton--title" />
              <Skeleton className="skeleton--line" />
            </div>
          </div>
        ) : post ? (
          <article className="home-showcase__card">
            <Link href={`/listings/${post._id}`} className="home-showcase__media" tabIndex={-1} aria-hidden="true">
              <PostPicture
                src={post.pics?.[0] ? mediaUrl(post.pics[0].path) : null}
                className="home-showcase__picture"
                width={640}
                height={480}
                loading="eager"
              />
              <span className="home-showcase__badge">
                <Sparkles size={13} aria-hidden="true" />
                تازه در دیوار
              </span>
            </Link>
            <div className="home-showcase__body">
              <div className="home-showcase__meta">
                <span>{post.category?.title ?? 'آگهی'}</span>
                <span>
                  <MapPin size={13} aria-hidden="true" />
                  {post.neighborhood?.name ?? post.city?.name ?? 'ایران'}
                </span>
              </div>
              <h2 className="home-showcase__title">
                <Link href={`/listings/${post._id}`}>{post.title}</Link>
              </h2>
              <div className="home-showcase__footer">
                <div>
                  <strong>{formatPrice(post.price)}</strong>
                  <small>{calculateRelativeTime(post.createdAt)}</small>
                </div>
                <Link className="home-showcase__link" href={`/listings/${post._id}`}>
                  مشاهده آگهی
                  <ArrowLeft size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ) : (
          <div className="home-showcase__empty">
            <span className="icon-tile">
              <Plus size={22} aria-hidden="true" />
            </span>
            <strong>جای آگهی تو اینجا خالیه</strong>
            <p>چیزی برای فروش داری؟ در چند دقیقه آگهیت را ثبت کن تا دیده شود.</p>
            <button type="button" className="btn btn--primary" onClick={handleCreate}>
              ثبت اولین آگهی
            </button>
          </div>
        )}

        <div className="home-showcase__note home-showcase__note--top">
          <span className="home-showcase__note-icon home-showcase__note-icon--forest">
            <MessageCircle size={17} aria-hidden="true" />
          </span>
          <div>
            <strong>مستقیم با فروشنده</strong>
            <small>بدون واسطه گفتگو کن</small>
          </div>
        </div>

        <div className="home-showcase__note home-showcase__note--bottom">
          <span className="home-showcase__note-icon home-showcase__note-icon--gold">
            <ShieldCheck size={17} aria-hidden="true" />
          </span>
          <div>
            <strong>خرید با خیال راحت</strong>
            <small>قبل از پرداخت، کالا را ببین</small>
          </div>
        </div>
      </div>
    </aside>
  );
}
