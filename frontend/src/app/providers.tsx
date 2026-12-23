'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { API_BASE, AUTH_ENDPOINTS, type AuthUser } from '@/api/contract';
import { axiosClient } from '@/api/http/axiosClient';
import { resetHttpInterceptors, setupHttpInterceptors } from '@/api/http/interceptors';

interface AuthContextValue {
  user: AuthUser | null;
  isLoadingSession: boolean;
  setSession: (accessToken: string, user: AuthUser) => void;
  clearSession: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

const mockWorkerEnabled =
  process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true' && process.env.NODE_ENV !== 'production';

const MockWorkerRuntime = dynamic(() => import('@/api/mocks/MockWorkerRuntime'), {
  ssr: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const accessTokenRef = useRef<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  const setSession = useCallback((accessToken: string, nextUser: AuthUser) => {
    accessTokenRef.current = accessToken;
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    accessTokenRef.current = null;
    setUser(null);
  }, []);

  useEffect(() => {
    setupHttpInterceptors({
      getAccessToken: () => accessTokenRef.current,
      setAccessToken: (token) => {
        accessTokenRef.current = token;
      },
      onSessionExpired: clearSession,
    });

    let active = true;
    axiosClient
      .get(`${API_BASE}${AUTH_ENDPOINTS.csrf}`)
      .then(() =>
        axiosClient.post<{ accessToken: string; user: AuthUser }>(
          `${API_BASE}${AUTH_ENDPOINTS.refresh}`,
        ),
      )
      .then((res) => {
        if (active) {
          accessTokenRef.current = res.data.accessToken;
          setUser(res.data.user);
        }
      })
      .catch(() => {
        if (active) {
          accessTokenRef.current = null;
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingSession(false);
        }
      });

    return () => {
      active = false;
      resetHttpInterceptors();
    };
  }, [clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isLoadingSession, setSession, clearSession }),
    [user, isLoadingSession, setSession, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useOptionalAuthSession(): AuthContextValue | null {
  return useContext(AuthContext);
}

export function useAuthSession(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthSession must be used within AuthProvider');
  }
  return ctx;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <RuntimeSetup>{children}</RuntimeSetup>
    </QueryClientProvider>
  );
}

function RuntimeSetup({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!mockWorkerEnabled);
  const [startupFailed, setStartupFailed] = useState(false);

  const handleReady = useCallback(() => {
    setReady(true);
  }, []);
  const handleError = useCallback((error: unknown) => {
    console.error('[MSW] Failed to start the browser worker.', error);
    setStartupFailed(true);
  }, []);

  return (
    <>
      {mockWorkerEnabled && (
        <MockWorkerRuntime onReady={handleReady} onError={handleError} />
      )}
      {startupFailed ? (
        <main role="alert" className="mx-auto min-h-screen max-w-xl p-8">
          Le mode démonstration est indisponible : le service de données mock n’a pas démarré.
        </main>
      ) : !ready ? (
        <main aria-busy="true" className="min-h-screen" />
      ) : (
        <AuthProvider>{children}</AuthProvider>
      )}
    </>
  );
}
