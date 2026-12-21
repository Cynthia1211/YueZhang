export const chatEndpoint = import.meta.env.VITE_CHAT_API_URL || 'http://127.0.0.1:8000/api/chat/stream';

export const contactEndpoint = import.meta.env.VITE_CONTACT_API_URL || (/\/chat\/stream\/?$/.test(chatEndpoint)
  ? chatEndpoint.replace(/\/chat\/stream\/?$/, '/contact')
  : new URL('/api/contact', new URL(chatEndpoint, window.location.href)).href);
