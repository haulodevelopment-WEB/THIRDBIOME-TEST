import { useEffect, useState } from 'react';
import { customerApi } from './client.js';

export function useStoreSettings() {
  const [settings, setSettings] = useState({});
  useEffect(() => {
    const controller = new AbortController();
    customerApi().request('store-settings', { signal: controller.signal })
      .then(({ body }) => {
        if (!controller.signal.aborted && body?.success && body.data) setSettings(body.data);
      }).catch(() => {
        // Keep the existing page usable when optional copy cannot load.
      });
    return () => controller.abort();
  }, []);
  return settings;
}
