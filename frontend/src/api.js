// All communication with the FitPath backend lives here.
import { todayKey } from './utils.js';

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const TOKEN_KEY = 'fitpath_token';

export const getToken = () => { try { return localStorage.getItem(TOKEN_KEY); } catch { return null; } };
export const setToken = t => { try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ } };

export class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function request(path, { method = 'GET', body } = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running on port 4000.', 0);
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error || 'Something went wrong. Try again.', res.status);
  return data;
}

export const api = {
  register: b => request('/api/auth/register', { method: 'POST', body: b }),
  login: b => request('/api/auth/login', { method: 'POST', body: b }),
  me: () => request('/api/me'),
  saveMe: b => request('/api/me', { method: 'PUT', body: b }),
  goals: () => request('/api/goals'),
  saveGoals: b => request('/api/goals', { method: 'PUT', body: b }),
  list: name => request(`/api/${name}?days=7&today=${todayKey()}`),   // workouts, meals, water, sleep
  add: (name, b) => request(`/api/${name}`, { method: 'POST', body: { ...b, date: todayKey() } }),
  remove: (name, id) => request(`/api/${name}/${id}`, { method: 'DELETE' }),
  saveSleep: hours => request('/api/sleep', { method: 'PUT', body: { hours, date: todayKey() } })
};
