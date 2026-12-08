const test = require('node:test');
const assert = require('node:assert/strict');
const createCorsOptions = require('../config/cors');

function optionsFor(environment, origins) {
  const previousEnvironment = process.env.NODE_ENV;
  const previousOrigins = process.env.CORS_ORIGINS;
  try {
    process.env.NODE_ENV = environment;
    if (origins === undefined) delete process.env.CORS_ORIGINS;
    else process.env.CORS_ORIGINS = origins;
    return createCorsOptions();
  } finally {
    if (previousEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnvironment;
    if (previousOrigins === undefined) delete process.env.CORS_ORIGINS;
    else process.env.CORS_ORIGINS = previousOrigins;
  }
}

function checkOrigin(options, origin) {
  let result;
  options.origin(origin, (error, allowed) => { result = {error, allowed}; });
  return result;
}

test('production allows the deployed frontend even with an older configured domain', () => {
  const options = optionsFor('production', ' https://tempora.nexar.services ');
  assert.equal(checkOrigin(options, 'https://tempora-fullstack.vercel.app').allowed, true);
  assert.equal(checkOrigin(options, 'https://tempora.nexar.services').allowed, true);
});

test('production works without CORS_ORIGINS and rejects unconfigured origins', () => {
  const options = optionsFor('production');
  assert.equal(checkOrigin(options, 'https://tempora-fullstack.vercel.app').allowed, true);
  for (const origin of ['https://unconfigured.example', 'http://localhost:3500']) {
    const result = checkOrigin(options, origin);
    assert.equal(result.error.statusCode, 403);
    assert.equal(result.allowed, undefined);
  }
});

test('development keeps localhost default and explicit origin overrides', () => {
  assert.equal(checkOrigin(optionsFor('development'), 'http://localhost:3500').allowed, true);
  const options = optionsFor('test', 'http://localhost:3501');
  assert.equal(checkOrigin(options, 'http://localhost:3501').allowed, true);
  assert.equal(checkOrigin(options, 'http://localhost:3500').error.statusCode, 403);
});

test('requests without Origin and the preflight response remain supported', () => {
  const options = optionsFor('production');
  assert.equal(checkOrigin(options, undefined).allowed, true);
  assert.equal(options.optionsSuccessStatus, 204);
});
