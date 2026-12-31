'use client';

import { useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import type { Social } from '@/types/api';

export const socialKeys = {
  all: ['socials'] as const,
};

export function getSocials() {
  return apiFetch<{ socials: Social[] }>('/v1/social');
}

export function useSocials() {
  return useQuery({
    queryKey: socialKeys.all,
    queryFn: getSocials,
    select: (data) => data.socials,
    staleTime: 5 * 60_000,
  });
}
