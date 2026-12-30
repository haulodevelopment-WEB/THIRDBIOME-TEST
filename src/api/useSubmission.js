import { useRef, useState } from 'react';
import { engagementError, submitEngagement } from './engagement.js';

export function useSubmission() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function send(kind, data) {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await submitEngagement(kind, data);
      return true;
    } catch (e) {
      setError(engagementError(e));
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return { busy, error, setError, send };
}
