'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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
  const [ready, setReady] = useState(false);
  const [startupFailed, setStartupFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const prepare = async () => {
      try {
        if (
          process.env.NEXT_PUBLIC_ENABLE_MOCKS === 'true' &&
          process.env.NODE_ENV !== 'production'
        ) {
          const { startMockWorker } = await import('@/api/mocks/browser');
          await startMockWorker();
        }
      } catch (error: unknown) {
        console.error('[MSW] Failed to start the browser worker.', error);
        if (active) setStartupFailed(true);
      } finally {
        if (active) setReady(true);
      }
    };

    void prepare();
    return () => {
      active = false;
    };
  }, []);

  if (startupFailed) {
    return (
      <main role="alert" className="mx-auto min-h-screen max-w-xl p-8">
        Le mode démonstration est indisponible : le service de données mock n’a pas démarré.
      </main>
    );
  }

  if (!ready) return <main aria-busy="true" className="min-h-screen" />;
  return <AuthProvider>{children}</AuthProvider>;
}
