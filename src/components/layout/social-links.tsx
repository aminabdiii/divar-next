'use client';

import { useSocials } from '@/features/socials/api';
import { cn } from '@/lib/utils/cn';
import { mediaUrl } from '@/lib/utils/media';

export function SocialLinks({ className, itemClassName }: { className?: string; itemClassName?: string }) {
  const { data: socials } = useSocials();
  if (!socials?.length) return null;

  return (
    <ul className={cn('social-links', className)}>
      {socials.map((social) => (
        <li key={social._id}>
          <a
            href={social.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={social.name}
            title={social.name}
            className={itemClassName}
          >
            <img src={mediaUrl(social.icon.path)} alt={social.name} width={35} height={35} loading="lazy" />
          </a>
        </li>
      ))}
    </ul>
  );
}
