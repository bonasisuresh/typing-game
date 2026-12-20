import { io } from 'socket.io-client';

function getDefaultSocketUrl() {
  if (!import.meta.env.PROD) return 'http://localhost:5000';
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app')) {
    return 'https://typing-game-mv5d.onrender.com';
  }
  return typeof window !== 'undefined' ? window.location.origin : 'https://typing-game-mv5d.onrender.com';
}

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || getDefaultSocketUrl();

export function createSocket(token) {
  return io(SOCKET_URL, {
    auth: { token },
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });
}
