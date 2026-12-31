'use client';

import { useQuery } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import type { LocationData } from '@/types/api';

export const locationKeys = {
  all: ['location'] as const,
};

export function getLocation() {
  return apiFetch<LocationData>('/v1/location');
}

export function useLocation() {
  return useQuery({
    queryKey: locationKeys.all,
    queryFn: getLocation,
    staleTime: 10 * 60_000,
  });
}
