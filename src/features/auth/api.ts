'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiFetch } from '@/lib/api/client';
import { useAuthStore } from '@/features/auth/store';
import type { AuthResponse, OtpChallenge, User } from '@/types/api';

export const authKeys = {
  me: (token: string | null) => ['auth', 'me', token] as const,
};

export function sendOtp(phone: string) {
  return apiFetch<OtpChallenge>('/v1/auth/send', { method: 'POST', json: { phone } });
}

export function verifyOtp(phone: string, otp: string) {
  return apiFetch<AuthResponse>('/v1/auth/verify', {
    method: 'POST',
    json: { phone, otp },
  });
}

export function getMe(token: string) {
  return apiFetch<{ user: User }>('/v1/auth/me', { token });
}

export function useMe() {
  const token = useAuthStore((state) => state.token);
  const hydrated = useAuthStore((state) => state.hydrated);
  const setUser = useAuthStore((state) => state.setUser);

  return useQuery({
    queryKey: authKeys.me(token),
    queryFn: async () => {
      if (!token) return null;
      const data = await getMe(token);
      setUser(data.user);
      return data.user;
    },
    enabled: hydrated && Boolean(token),
    staleTime: 60_000,
    retry: false,
  });
}

export function useSendOtp() {
  return useMutation({ mutationFn: sendOtp });
}

export function useVerifyOtp() {
  const setSession = useAuthStore((state) => state.setSession);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ phone, otp }: { phone: string; otp: string }) => verifyOtp(phone, otp),
    onSuccess: (data) => {
      queryClient.clear();
      setSession(data.token, data.user);
    },
  });
}
