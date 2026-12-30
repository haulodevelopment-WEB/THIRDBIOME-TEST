import { useEffect, useState } from 'react';
import { customerApi } from './client.js';
import { submitAuth } from './auth.js';

export function useCustomer() {
  const [user, setUser] = useState(undefined);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const { body } = await customerApi().request('auth/me', { signal });
        if (!body?.customer?.id) throw new Error();
        if (!signal.aborted) setUser(body.customer);
      } catch (e) {
        if (signal.aborted) return;
        if (e.status === 401) setUser(null);
        else setError('Cannot check your session. Please refresh.');
      }
    }
    load();
    function restore(event) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener('pageshow', restore);
    return () => {
      controller.abort();
      window.removeEventListener('pageshow', restore);
    };
  }, []);

  async function logout(event) {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await submitAuth('logout');
      window.location.replace('/sign-in');
    } catch (e) {
      if (e.status === 401) window.location.replace('/sign-in');
      else setError('Sign out could not be confirmed. Please refresh.');
      button.disabled = false;
    }
  }
  return { user, error, logout };
}
