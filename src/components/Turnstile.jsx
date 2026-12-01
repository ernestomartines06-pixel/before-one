import { useEffect, useRef } from 'react';

/**
 * Componente Cloudflare Turnstile invisibile / managed.
 * Se la siteKey non è fornita, esegue graceful fallback senza bloccare l'interfaccia.
 */
export default function Turnstile({ siteKey, onVerify, onError, onExpire }) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const onVerifyRef = useRef(onVerify);
  const onErrorRef = useRef(onError);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onErrorRef.current = onError;
    onExpireRef.current = onExpire;
  }, [onVerify, onError, onExpire]);

  useEffect(() => {
    if (!siteKey) return;

    let isMounted = true;

    const renderWidget = () => {
      if (!window.turnstile || !containerRef.current || !isMounted) return;
      if (widgetIdRef.current !== null) return;

      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          callback: (token) => {
            if (isMounted && onVerifyRef.current) onVerifyRef.current(token);
          },
          'error-callback': () => {
            if (isMounted && onErrorRef.current) onErrorRef.current();
          },
          'expired-callback': () => {
            if (isMounted && onExpireRef.current) onExpireRef.current();
          },
          theme: 'light',
          size: 'flexible',
        });
      } catch (err) {
        console.warn('[Turnstile] Render error:', err);
      }
    };

    const removeWidget = () => {
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore
        }
        widgetIdRef.current = null;
      }
    };

    if (window.turnstile) {
      renderWidget();
      return () => {
        isMounted = false;
        removeWidget();
      };
    }

    const scriptId = 'cf-turnstile-script';
    let script = document.getElementById(scriptId);

    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }

    const checkInterval = setInterval(() => {
      if (window.turnstile) {
        clearInterval(checkInterval);
        renderWidget();
      }
    }, 100);

    const timeout = setTimeout(() => clearInterval(checkInterval), 5000);

    return () => {
      isMounted = false;
      clearInterval(checkInterval);
      clearTimeout(timeout);
      removeWidget();
    };
  }, [siteKey]);

  if (!siteKey) return null;

  return (
    <div className="turnstile-container" style={{ margin: '12px 0', minHeight: 40 }}>
      <div ref={containerRef} />
    </div>
  );
}
