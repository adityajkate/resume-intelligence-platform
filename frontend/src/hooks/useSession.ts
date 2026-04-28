import { useEffect, useState } from 'react';
import { getActiveSession, getStoredSessions, setActiveSession as storeActive } from '../lib/storage';

export function useSession() {
  const [sessions, setSessions] = useState<string[]>(() => getStoredSessions());
  const [activeSession, setActiveSessionState] = useState<string | null>(() => getActiveSession());

  useEffect(() => {
    const sync = () => {
      setSessions(getStoredSessions());
      setActiveSessionState(getActiveSession());
    };
    window.addEventListener('questcv-session-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('questcv-session-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const setActiveSession = (sessionId: string) => {
    storeActive(sessionId);
    setActiveSessionState(sessionId);
  };

  return { sessions, activeSession, setActiveSession };
}
