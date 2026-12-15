import * as SecureStore from 'expo-secure-store';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ApiError,
  setAccessToken,
  setRefreshHandler,
  setUnauthorizedHandler,
} from '@/lib/http';
import { fetchMe, login as loginRequest, refresh as refreshRequest } from '@/services/auth';
import { createUser, type CreateUserPayload } from '@/services/users';
import type { AuthTokens, Me } from '@/types/api';

const ACCESS_TOKEN_KEY = 'inventario.accessToken';
const REFRESH_TOKEN_KEY = 'inventario.refreshToken';

type AuthStatus = 'restoring' | 'authenticated' | 'unauthenticated';

type AuthContextValue = {
  status: AuthStatus;
  user: Me | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (payload: CreateUserPayload) => Promise<void>;
  signOut: () => Promise<void>;
  reloadUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function readTokens(): Promise<AuthTokens | null> {
  try {
    const [accessToken, refreshToken] = await Promise.all([
      SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    ]);
    if (!accessToken || !refreshToken) return null;
    return { accessToken, refreshToken };
  } catch {
    return null;
  }
}

async function saveTokens(tokens: AuthTokens): Promise<void> {
  try {
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_TOKEN_KEY, tokens.accessToken),
      SecureStore.setItemAsync(REFRESH_TOKEN_KEY, tokens.refreshToken),
    ]);
  } catch {
    // Sem armazenamento seguro a sessão continua válida apenas em memória.
  }
}

async function clearTokens(): Promise<void> {
  try {
    await Promise.all([
      SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
      SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    ]);
  } catch {
    // ignora falha ao limpar armazenamento
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('restoring');
  const [user, setUser] = useState<Me | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);

  const applyTokens = useCallback(async (tokens: AuthTokens) => {
    setAccessToken(tokens.accessToken);
    setRefreshToken(tokens.refreshToken);
    await saveTokens(tokens);
    const me = await fetchMe();
    setUser(me);
    setStatus('authenticated');
  }, []);

  const signOut = useCallback(async () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setStatus('unauthenticated');
    await clearTokens();
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const tokens = await loginRequest(email.trim().toLowerCase(), password);
      await applyTokens(tokens);
    },
    [applyTokens],
  );

  const signUp = useCallback(
    async (payload: CreateUserPayload) => {
      await createUser(payload);
      await signIn(payload.email, payload.password);
    },
    [signIn],
  );

  const reloadUser = useCallback(async () => {
    const me = await fetchMe();
    setUser(me);
  }, []);

  // Restaura a sessão ao abrir o app (renovando o access token se necessário).
  useEffect(() => {
    let alive = true;

    const restore = async () => {
      const tokens = await readTokens();
      if (!alive) return;
      if (!tokens) {
        setStatus('unauthenticated');
        return;
      }

      setAccessToken(tokens.accessToken);
      setRefreshToken(tokens.refreshToken);
      try {
        const me = await fetchMe();
        if (!alive) return;
        setUser(me);
        setStatus('authenticated');
      } catch (error) {
        const isAuthError = error instanceof ApiError && error.status === 401;
        if (!isAuthError) {
          if (!alive) return;
          setStatus('unauthenticated');
          setAccessToken(null);
          return;
        }
        try {
          const refreshed = await refreshRequest(tokens.refreshToken);
          if (!alive) return;
          const nextTokens: AuthTokens = {
            accessToken: refreshed.accessToken,
            refreshToken: tokens.refreshToken,
          };
          await applyTokens(nextTokens);
        } catch {
          if (!alive) return;
          await signOut();
        }
      }
    };

    void restore();
    return () => {
      alive = false;
    };
  }, [applyTokens, signOut]);

  // Renova o token uma vez antes de encerrar uma sessão com access token expirado.
  useEffect(() => {
    if (status !== 'authenticated' || !refreshToken) {
      setRefreshHandler(null);
      setUnauthorizedHandler(null);
      return;
    }

    setRefreshHandler(async () => {
      try {
        const refreshed = await refreshRequest(refreshToken);
        const tokens = { accessToken: refreshed.accessToken, refreshToken };
        setAccessToken(tokens.accessToken);
        await saveTokens(tokens);
        return true;
      } catch {
        return false;
      }
    });
    setUnauthorizedHandler(() => {
      void signOut();
    });

    return () => {
      setRefreshHandler(null);
      setUnauthorizedHandler(null);
    };
  }, [refreshToken, status, signOut]);

  const value = useMemo<AuthContextValue>(
    () => ({ status, user, signIn, signUp, signOut, reloadUser }),
    [status, user, signIn, signUp, signOut, reloadUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
}
