import { io } from 'socket.io-client';

function resolveSocketUrl() {
  const envUrl = (import.meta.env.VITE_SOCKET_URL || '').trim().replace(/\/$/, '');
  const isBrowserLocal =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  if (!isBrowserLocal) {
    if (envUrl && !envUrl.includes('localhost') && !envUrl.includes('127.0.0.1')) {
      return envUrl;
    }
    if (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')) {
      return 'https://typing-game-mv5d.onrender.com';
    }
    return typeof window !== 'undefined'
      ? window.location.origin
      : 'https://typing-game-mv5d.onrender.com';
  }

  return envUrl || 'http://localhost:5000';
}

export function createSocket(token) {
  return io(resolveSocketUrl(), {
    auth: { token },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });
}
