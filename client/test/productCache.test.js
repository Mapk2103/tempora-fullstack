import test from 'node:test';
import assert from 'node:assert/strict';
import { QueryClient } from '@tanstack/react-query';
import { syncProductChange, PRODUCT_CHANGE_KEY } from '../src/utils/productCache.js';

const original = { _id: 'real', name: 'Tempus Aurfus', description: 'Before' };
const fixture = { _id: 'test', name: 'Test', description: 'Test description' };
const createClient = () => new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });

test('edits replace cached list and detail with the saved server response', async () => {
  const client = createClient();
  client.setQueryData(['products'], [original, fixture]);
  client.setQueryData(['product', original._id], original);
  const updated = { ...original, description: 'After' };
  await syncProductChange(client, { product: updated });
  assert.deepEqual(client.getQueryData(['products']), [updated, fixture]);
  assert.deepEqual(client.getQueryData(['product', original._id]), updated);
  assert.equal(client.getQueryState(['products']).isInvalidated, true);
  client.clear();
});

test('creation does not duplicate an existing product; deletion preserves other products', async () => {
  const client = createClient();
  client.setQueryData(['products'], [original]);
  await syncProductChange(client, { product: fixture });
  await syncProductChange(client, { product: fixture });
  assert.equal(client.getQueryData(['products']).length, 2);
  await syncProductChange(client, { deletedId: fixture._id });
  assert.deepEqual(client.getQueryData(['products']), [original]);
  assert.equal(client.getQueryData(['product', fixture._id]), null);
  client.clear();
});

test('an older in-flight read cannot overwrite a successful edit', async () => {
  const client = createClient();
  client.setQueryData(['products'], [original]);
  let finishRead;
  let signal;
  const pending = client.fetchQuery({ queryKey: ['products'], queryFn: (context) => {
    signal = context.signal;
    return new Promise((resolve) => { finishRead = resolve; });
  } }).catch(() => {});
  const updated = { ...original, description: 'New saved value' };
  await syncProductChange(client, { product: updated });
  assert.equal(signal.aborted, true);
  finishRead([original]);
  await pending;
  assert.deepEqual(client.getQueryData(['products']), [updated]);
  client.clear();
});

test('changes notify other tabs without sending product data and tolerate blocked storage', async () => {
  const client = createClient();
  const writes = [];
  globalThis.window = { localStorage: { setItem: (...args) => writes.push(args) } };
  try {
    await syncProductChange(client, { product: original });
    assert.equal(writes[0][0], PRODUCT_CHANGE_KEY);
    assert.equal(writes[0][1].includes(original.name), false);
    window.localStorage.setItem = () => { throw new Error('Storage blocked'); };
    await syncProductChange(client, { deletedId: original._id });
    assert.equal(client.getQueryData(['product', original._id]), null);
  } finally {
    delete globalThis.window;
    client.clear();
  }
});
