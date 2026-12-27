import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      width?: number;
    }
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

export default function GoogleSignInButton({
  theme = 'outline',
  compact = false,
  onSuccess,
}: {
  theme?: 'outline' | 'filled_black';
  compact?: boolean;
  onSuccess?: () => void;
}) {
  const { googleClientId, configLoaded, signingIn, signInWithGoogleCredential } =
    useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(
    () => Boolean(typeof window !== 'undefined' && window.google?.accounts?.id)
  );

  useEffect(() => {
    if (!googleClientId || scriptReady) return;
    let attempts = 0;
    const timer = window.setInterval(() => {
      attempts += 1;
      if (window.google?.accounts?.id) {
        setScriptReady(true);
        window.clearInterval(timer);
      } else if (attempts > 40) {
        window.clearInterval(timer);
      }
    }, 150);
    return () => window.clearInterval(timer);
  }, [googleClientId, scriptReady]);

  useEffect(() => {
    if (!googleClientId || !scriptReady || !containerRef.current) return;
    const gsi = window.google?.accounts?.id;
    if (!gsi) return;

    containerRef.current.innerHTML = '';
    gsi.initialize({
      client_id: googleClientId,
      callback: (response) => {
        if (!response.credential) return;
        signInWithGoogleCredential(response.credential)
          .then(() => onSuccess?.())
          .catch(() => {});
      },
    });
    gsi.renderButton(containerRef.current, {
      type: 'standard',
      theme,
      size: compact ? 'medium' : 'large',
      text: compact ? 'signin' : 'continue_with',
      shape: 'pill',
      width: compact ? 180 : 280,
    });
  }, [googleClientId, scriptReady, theme, compact, signInWithGoogleCredential, onSuccess]);

  if (!configLoaded) {
    return (
      <div className="h-10 w-48 rounded-full border border-rule/60 animate-pulse bg-black/5" />
    );
  }

  if (!googleClientId) {
    if (compact) return null;
    return (
      <div className="rounded-2xl border border-rule p-5 text-sm space-y-2">
        <p className="mono text-[10px] uppercase tracking-[.22em] text-cobalt-light">
          Google Sign-In not configured
        </p>
        <p className="text-fog leading-relaxed">
          Set <code className="mono text-xs px-1.5 py-0.5 rounded bg-white/10">GOOGLE_CLIENT_ID</code> on
          the backend (or <code className="mono text-xs px-1.5 py-0.5 rounded bg-white/10">VITE_GOOGLE_CLIENT_ID</code>{' '}
          at build time) to enable Google Account authentication.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div
        ref={containerRef}
        className={signingIn ? 'opacity-60 pointer-events-none' : ''}
      />
      {!scriptReady && (
        <span className="mono text-[10px] uppercase tracking-[.2em] text-fog">
          Loading Google Sign-In…
        </span>
      )}
    </div>
  );
}
