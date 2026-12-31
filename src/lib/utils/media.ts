import { API_BASE } from '@/lib/api/client';

/** Resolve an API media path (including signed draft preview queries) for an <img> element. */
export function mediaUrl(path?: string | null) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  return `${API_BASE}/${path.replace(/^\/+/, '')}`;
}

export const NO_PICTURE = '/images/main/noPicture.png';
