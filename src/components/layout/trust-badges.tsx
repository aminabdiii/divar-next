import { cn } from '@/lib/utils/cn';

const badges = [
  { src: '/images/main/enamad.png', alt: 'نماد اعتماد الکترونیکی' },
  { src: '/images/main/etehadie.png', alt: 'اتحادیه کسب‌وکارهای مجازی' },
  { src: '/images/main/neshan.png', alt: 'نشان ملی ثبت' },
];

export function TrustBadges({ className, imageClassName }: { className?: string; imageClassName?: string }) {
  return (
    <div className={cn('trust-badges', className)}>
      {badges.map((badge) => (
        <span key={badge.src} className="trust-badge">
          <img src={badge.src} alt={badge.alt} width={64} height={64} loading="lazy" className={imageClassName} />
        </span>
      ))}
    </div>
  );
}
