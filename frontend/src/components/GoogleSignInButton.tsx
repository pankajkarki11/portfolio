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
      shape: 'rectangular',
      width: compact ? 180 : 280,
    });
  }, [googleClientId, scriptReady, theme, compact, signInWithGoogleCredential, onSuccess]);

  if (!configLoaded) {
    return (
      <div className="h-10 w-48 border border-ink/20 animate-pulse bg-putty/70" />
    );
  }

  if (!googleClientId) {
    if (compact) return null;
    return (
      <div className="border border-ink/25 bg-bone p-5 text-sm space-y-2.5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-signal font-medium">
          [ NOTICE // GOOGLE SIGN-IN NOT CONFIGURED ]
        </p>
        <p className="text-ink/80 leading-relaxed">
          Set{' '}
          <code className="font-mono text-xs px-1.5 py-0.5 border border-ink/20 bg-putty text-ink">
            GOOGLE_CLIENT_ID
          </code>{' '}
          on the backend (or{' '}
          <code className="font-mono text-xs px-1.5 py-0.5 border border-ink/20 bg-putty text-ink">
            VITE_GOOGLE_CLIENT_ID
          </code>{' '}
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
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/75">
          Loading Google Sign-In…
        </span>
      )}
    </div>
  );
}
