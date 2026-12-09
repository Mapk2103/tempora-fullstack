import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { AxiosError } from 'axios';
import api, { authAPI, subscribeSessionExpired } from '../src/services/api.js';
import { getProductDescription } from '../src/utils/productContent.js';

beforeEach(() => {
  const values = new Map();
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: (key) => values.delete(key)
    }
  });
});

const rejectWith = (status, code = 'ERR_BAD_RESPONSE') => async (config) => {
  throw new AxiosError('Simulated failure', code, config, null,
    status ? { status, data: {}, headers: {}, config } : undefined);
};

test('saved descriptions win for every original product name', () => {
  for (const name of ['Tempus Aurfus', 'PENJAURA', 'GELLER', 'New watch']) {
    assert.equal(getProductDescription({ name, description: 'Edited in Admin' }), 'Edited in Admin');
  }
});

test('requests have a finite timeout and carry the active session', async () => {
  localStorage.setItem('token', 'current-session');
  api.defaults.adapter = async (config) => {
    assert.equal(config.timeout, 20000);
    assert.equal(config.headers.get('Authorization'), 'Bearer current-session');
    return { status: 200, data: {}, headers: {}, config };
  };
  await api.get('/auth/me');
});

test('network errors, timeouts, server failures and forbidden actions keep the session', async () => {
  localStorage.setItem('token', 'current-session');
  let notifications = 0;
  const unsubscribe = subscribeSessionExpired(() => notifications++);
  try {
    for (const [status, code] of [[undefined, 'ERR_NETWORK'], [undefined, 'ECONNABORTED'], [500], [503], [403]]) {
      api.defaults.adapter = rejectWith(status, code);
      await assert.rejects(api.get('/auth/me'));
      assert.equal(localStorage.getItem('token'), 'current-session');
    }
    assert.equal(notifications, 0);
  } finally { unsubscribe(); }
});

test('a 401 for the current session clears it and notifies once', async () => {
  localStorage.setItem('token', 'expired-session');
  let notifications = 0;
  const unsubscribe = subscribeSessionExpired(() => notifications++);
  try {
    api.defaults.adapter = rejectWith(401);
    await assert.rejects(api.get('/quotations/my-quotations'));
    await assert.rejects(api.get('/auth/me'));
    assert.equal(localStorage.getItem('token'), null);
    assert.equal(notifications, 1);
  } finally { unsubscribe(); }
});

test('a delayed 401 cannot clear a newer login', async () => {
  localStorage.setItem('token', 'old-session');
  let rejectRequest;
  const started = new Promise((resolve) => {
    api.defaults.adapter = (config) => new Promise((_resolve, reject) => {
      rejectRequest = () => reject(new AxiosError('Expired', 'ERR_BAD_RESPONSE', config, null, { status: 401 }));
      resolve();
    });
  });
  const pending = api.get('/auth/me');
  await started;
  localStorage.setItem('token', 'new-session');
  rejectRequest();
  await assert.rejects(pending);
  assert.equal(localStorage.getItem('token'), 'new-session');
});

test('invalid login or signup does not expire an existing session', async () => {
  localStorage.setItem('token', 'current-session');
  api.defaults.adapter = async (config) => {
    assert.equal(config.headers.get('Authorization'), undefined);
    return rejectWith(401)(config);
  };
  await assert.rejects(authAPI.login({ email: 'test@example.com', password: 'incorrect' }));
  await assert.rejects(authAPI.register({ name: 'Test' }));
  assert.equal(localStorage.getItem('token'), 'current-session');
});

test('unmounted subscribers are not notified', async () => {
  localStorage.setItem('token', 'expired-session');
  let called = false;
  const unsubscribe = subscribeSessionExpired(() => { called = true; });
  unsubscribe();
  api.defaults.adapter = rejectWith(401);
  await assert.rejects(api.get('/auth/me'));
  assert.equal(called, false);
});
