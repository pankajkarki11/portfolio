import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  fetchConfig,
  fetchMe,
  loginWithGoogle,
  type AuthUser,
} from '../lib/api';

const LS_TOKEN = 'pk_session_token';
const LS_USER = 'pk_session_user';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  googleClientId: string;
  configLoaded: boolean;
  signingIn: boolean;
  error: string | null;
  signInWithGoogleCredential: (idToken: string) => Promise<void>;
  signOut: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(LS_USER);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(LS_TOKEN)
  );
  const [user, setUser] = useState<AuthUser | null>(readStoredUser);
  const [googleClientId, setGoogleClientId] = useState<string>(
    import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  );
  const [configLoaded, setConfigLoaded] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchConfig().then((cfg) => {
      if (!active) return;
      setGoogleClientId(cfg.googleClientId);
      setConfigLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!token) return;
    let active = true;
    fetchMe(token)
      .then((freshUser) => {
        if (!active) return;
        setUser(freshUser);
        localStorage.setItem(LS_USER, JSON.stringify(freshUser));
      })
      .catch(() => {
        if (!active) return;
        localStorage.removeItem(LS_TOKEN);
        localStorage.removeItem(LS_USER);
        setToken(null);
        setUser(null);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const signInWithGoogleCredential = useCallback(async (idToken: string) => {
    setSigningIn(true);
    setError(null);
    try {
      const res = await loginWithGoogle(idToken);
      localStorage.setItem(LS_TOKEN, res.token);
      localStorage.setItem(LS_USER, JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Google sign-in failed';
      setError(msg);
      throw e;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(LS_TOKEN);
    localStorage.removeItem(LS_USER);
    setToken(null);
    setUser(null);
    setError(null);
    const g = (
      window as unknown as {
        google?: { accounts?: { id?: { disableAutoSelect?: () => void } } };
      }
    ).google;
    g?.accounts?.id?.disableAutoSelect?.();
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        googleClientId,
        configLoaded,
        signingIn,
        error,
        signInWithGoogleCredential,
        signOut,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
