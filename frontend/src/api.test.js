import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { api, ApiError, setToken, getToken } from './api.js';
import { todayKey } from './utils.js';

const store = {};
beforeEach(() => {
  Object.keys(store).forEach(k => delete store[k]);
  vi.stubGlobal('localStorage', {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  });
});
afterEach(() => { vi.unstubAllGlobals(); });

const reply = (status, body) => ({ ok: status < 400, status, json: async () => body });

describe('api client', () => {
  it('sends the saved token as a Bearer header', async () => {
    setToken('abc123');
    const fetchMock = vi.fn().mockResolvedValue(reply(200, { id: 1 }));
    vi.stubGlobal('fetch', fetchMock);
    await api.me();
    const [url, opts] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/me$/);
    expect(opts.headers.Authorization).toBe('Bearer abc123');
  });

  it('sends no Authorization header when logged out', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(200, {})));
    await api.me();
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it('throws an ApiError with the server message and status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(401, { error: 'Invalid email or password' })));
    await expect(api.login({ email: 'a@b.com', password: 'x' })).rejects.toMatchObject({
      message: 'Invalid email or password', status: 401
    });
  });

  it('explains when the server cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const err = await api.me().catch(e => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.status).toBe(0);
    expect(err.message).toMatch(/Cannot reach the server/);
  });

  it('returns null for a 204 response (delete)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 204 }));
    expect(await api.remove('meals', 5)).toBeNull();
    expect(fetch.mock.calls[0][1].method).toBe('DELETE');
  });

  it('sends the user\'s own date with reads and writes', async () => {
    const today = todayKey();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(200, [])));
    await api.list('meals');
    expect(fetch.mock.calls[0][0]).toContain(`today=${today}`);
    await api.add('water', { amount_ml: 250 });
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({ amount_ml: 250, date: today });
    await api.saveSleep(7);
    expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({ hours: 7, date: today });
  });

  it('stores and clears the token', () => {
    setToken('t');
    expect(getToken()).toBe('t');
    setToken(null);
    expect(getToken()).toBeNull();
  });
});
