const SESSION_KEY = 'questcv.sessions';
const ACTIVE_KEY = 'questcv.activeSession';

export function getStoredSessions(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || '[]');
  } catch {
    return [];
  }
}

export function addStoredSession(sessionId: string): string[] {
  const sessions = [sessionId, ...getStoredSessions().filter((id) => id !== sessionId)].slice(0, 3);
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
  localStorage.setItem(ACTIVE_KEY, sessionId);
  window.dispatchEvent(new Event('questcv-session-change'));
  return sessions;
}

export function removeStoredSession(sessionId: string): string[] {
  const sessions = getStoredSessions().filter((id) => id !== sessionId);
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
  if (localStorage.getItem(ACTIVE_KEY) === sessionId) {
    if (sessions[0]) localStorage.setItem(ACTIVE_KEY, sessions[0]);
    else localStorage.removeItem(ACTIVE_KEY);
  }
  window.dispatchEvent(new Event('questcv-session-change'));
  return sessions;
}

export function getActiveSession(): string | null {
  return localStorage.getItem(ACTIVE_KEY) || getStoredSessions()[0] || null;
}

export function setActiveSession(sessionId: string): void {
  localStorage.setItem(ACTIVE_KEY, sessionId);
  window.dispatchEvent(new Event('questcv-session-change'));
}
