'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';

import { DialogProvider } from '@/components/ui/alert-dialog';
import { LoginModal } from '@/features/auth/login-modal';
import { getMe } from '@/features/auth/api';
import { readStoredToken, useAuthStore } from '@/features/auth/store';
import { hydrateCitiesFromStorage } from '@/features/cities/store';
import { CityModal } from '@/features/cities/city-modal';
import { ApiError } from '@/lib/api/client';
import { QueryProvider } from '@/lib/query/provider';

function AppHydrator() {
  const queryClient = useQueryClient();

  useEffect(() => {
    hydrateCitiesFromStorage();
    const token = readStoredToken();

    if (!token) {
      useAuthStore.getState().setHydrated(true);
    } else {
      useAuthStore.setState({ token });
      getMe(token)
        .then((data) => {
          if (useAuthStore.getState().token !== token) return;
          useAuthStore.getState().setUser(data.user);
        })
        .catch((error: unknown) => {
          if (useAuthStore.getState().token !== token) return;
          if (error instanceof ApiError && error.status === 401) {
            useAuthStore.getState().clearSession();
          }
        })
        .finally(() => {
          if (useAuthStore.getState().token === token) {
            useAuthStore.getState().setHydrated(true);
          }
        });
    }

    const onUnauthorized = () => {
      useAuthStore.getState().clearSession();
      queryClient.clear();
    };
    window.addEventListener('divar:unauthorized', onUnauthorized);
    return () => window.removeEventListener('divar:unauthorized', onUnauthorized);
  }, [queryClient]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <DialogProvider>
        <AppHydrator />
        {children}
        <LoginModal />
        <CityModal />
      </DialogProvider>
    </QueryProvider>
  );
}
