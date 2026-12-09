import React, { useEffect, useState } from 'react';
import './css/update-notice.css';

const CHECK_INTERVAL_MS = 60000;
const REQUEST_TIMEOUT_MS = 10000;

const UpdateNotice = () => {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (!import.meta.env.PROD) return undefined;

    let stopped = false;
    let request = null;
    let timeoutId;

    const checkVersion = async () => {
      if (stopped || request || document.visibilityState === 'hidden') return;

      request = new AbortController();
      timeoutId = window.setTimeout(() => request?.abort(), REQUEST_TIMEOUT_MS);
      try {
        const response = await fetch('/version.json', {
          cache: 'no-store',
          signal: request.signal
        });
        if (!response.ok) return;

        const version = await response.json();
        if (!stopped && typeof version.buildId === 'string' && version.buildId) {
          setUpdateAvailable(version.buildId !== import.meta.env.VITE_APP_BUILD_ID);
        }
      } catch {
        // Keep the current page usable while offline or during a deployment.
      } finally {
        window.clearTimeout(timeoutId);
        request = null;
      }
    };

    checkVersion();
    const intervalId = window.setInterval(checkVersion, CHECK_INTERVAL_MS);
    window.addEventListener('focus', checkVersion);
    window.addEventListener('pageshow', checkVersion);
    document.addEventListener('visibilitychange', checkVersion);

    return () => {
      stopped = true;
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
      request?.abort();
      window.removeEventListener('focus', checkVersion);
      window.removeEventListener('pageshow', checkVersion);
      document.removeEventListener('visibilitychange', checkVersion);
    };
  }, []);

  if (!updateAvailable) return null;

  return (
    <aside className="update-notice" role="status" aria-live="polite">
      <p>A new version of Témpora is available. Refresh when you are ready.</p>
      <button type="button" onClick={() => window.location.reload()}>
        Refresh now
      </button>
    </aside>
  );
};

export default UpdateNotice;
