export function getToken() {
  return localStorage.getItem('token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('token', token);
  else localStorage.removeItem('token');
}

export const API_BASE = import.meta.env?.VITE_API_URL || 'https://study-ai-4dci.onrender.com';

export async function fetchWithAuth(url, options = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const fullUrl = /^https?:/i.test(url) ? url : `${API_BASE}${url}`;
  const res = await fetch(fullUrl, { ...options, headers });
  return res;
}


