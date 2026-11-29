import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { BusinessCheck, VardicApiError } from '../index.js';
import { mockFetch } from './helpers.mjs';

const make = (fetch, opts = {}) => new BusinessCheck({ apiKey: 'vd_test_abc', fetch, ...opts });

describe('constructor', () => {
  test('throws without a key', () => {
    const saved = process.env.VARDIC_API_KEY;
    delete process.env.VARDIC_API_KEY;
    try {
      assert.throws(() => new BusinessCheck({ fetch: mockFetch({}) }), /VARDIC_API_KEY/);
    } finally {
      if (saved !== undefined) process.env.VARDIC_API_KEY = saved;
    }
  });

  test('reads VARDIC_API_KEY from the environment', async () => {
    const saved = process.env.VARDIC_API_KEY;
    process.env.VARDIC_API_KEY = 'vd_test_env';
    try {
      const f = mockFetch({ body: {} });
      await new BusinessCheck({ fetch: f }).account();
      assert.equal(f.calls[0].headers['x-api-key'], 'vd_test_env');
    } finally {
      if (saved === undefined) delete process.env.VARDIC_API_KEY; else process.env.VARDIC_API_KEY = saved;
    }
  });

  test('uses the production base URL by default and trims a trailing slash on custom ones', async () => {
    const f = mockFetch({ body: {} });
    await make(f).account();
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/account');
    const g = mockFetch({ body: {} });
    await make(g, { baseUrl: 'https://example.test/' }).account();
    assert.equal(g.calls[0].url, 'https://example.test/v1/account');
  });
});

describe('requests', () => {
  test('check: GET with the company number and api key header, no query string', async () => {
    const f = mockFetch({ body: { data: { risk: 'low' } } });
    const out = await make(f).check('00445790');
    assert.deepEqual(out, { data: { risk: 'low' } });
    const c = f.calls[0];
    assert.equal(c.method, 'GET');
    assert.equal(c.url, 'https://api.vardic.dev/v1/companies/00445790');
    assert.equal(c.headers['x-api-key'], 'vd_test_abc');
    assert.equal(c.body, undefined);
  });

  test('check: vat, eori and include go in the query string', async () => {
    const f = mockFetch({ body: {} });
    await make(f).check('00445790', { vat: 'GB123456789', eori: 'GB123456789000', include: ['charity', 'filings'] });
    const u = new URL(f.calls[0].url);
    assert.equal(u.pathname, '/v1/companies/00445790');
    assert.equal(u.searchParams.get('vat'), 'GB123456789');
    assert.equal(u.searchParams.get('eori'), 'GB123456789000');
    assert.equal(u.searchParams.get('include'), 'charity,filings');
  });

  test('check: include accepts a single string', async () => {
    const f = mockFetch({ body: {} });
    await make(f).check('00445790', { include: 'charity' });
    assert.equal(new URL(f.calls[0].url).searchParams.get('include'), 'charity');
  });

  test('check: encodes the company number', async () => {
    const f = mockFetch({ body: {} });
    await make(f).check('SC 123/4');
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/companies/SC%20123%2F4');
  });

  test('search: GET with an encoded query', async () => {
    const f = mockFetch({ body: { data: [] } });
    await make(f).search('Marks & Spencer');
    assert.equal(f.calls[0].method, 'GET');
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/companies/search?q=Marks%20%26%20Spencer');
  });

  test('vat: GET /v1/vat/{number}', async () => {
    const f = mockFetch({ body: {} });
    await make(f).vat('GB123456789');
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/vat/GB123456789');
  });

  test('eori: GET /v1/eori/{number}', async () => {
    const f = mockFetch({ body: {} });
    await make(f).eori('GB123456789000');
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/eori/GB123456789000');
  });

  test('watch: POST with only the fields given', async () => {
    const f = mockFetch({ body: { id: 'w_1' } });
    await make(f).watch('00445790', 'https://example.com/hook');
    const c = f.calls[0];
    assert.equal(c.method, 'POST');
    assert.equal(c.url, 'https://api.vardic.dev/v1/watches');
    assert.equal(c.headers['content-type'], 'application/json');
    assert.deepEqual(JSON.parse(c.body), { companyNumber: '00445790', url: 'https://example.com/hook' });
  });

  test('watch: events and emailDigest are included when set', async () => {
    const f = mockFetch({ body: {} });
    await make(f).watch('00445790', 'https://example.com/hook', { events: ['status_changed'], emailDigest: true });
    assert.deepEqual(JSON.parse(f.calls[0].body), {
      companyNumber: '00445790', url: 'https://example.com/hook', events: ['status_changed'], emailDigest: true,
    });
  });

  test('listWatches: GET /v1/watches', async () => {
    const f = mockFetch({ body: { data: [] } });
    await make(f).listWatches();
    assert.equal(f.calls[0].method, 'GET');
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/watches');
  });

  test('deleteWatch: DELETE with an encoded id, 204 gives null', async () => {
    const f = mockFetch({ status: 204 });
    const out = await make(f).deleteWatch('w/1');
    assert.equal(out, null);
    assert.equal(f.calls[0].method, 'DELETE');
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/watches/w%2F1');
  });

  test('account: GET /v1/account', async () => {
    const f = mockFetch({ body: { plan: 'free' } });
    assert.deepEqual(await make(f).account(), { plan: 'free' });
    assert.equal(f.calls[0].url, 'https://api.vardic.dev/v1/account');
  });

  test('passes an abort signal for the timeout', async () => {
    const f = mockFetch({ body: {} });
    await make(f, { timeoutMs: 1000 }).account();
    assert.ok(f.calls[0].signal instanceof AbortSignal);
  });
});

describe('errors', () => {
  test('maps an API error body to VardicApiError', async () => {
    const f = mockFetch({ status: 404, body: { error: { code: 'company_not_found', message: 'No company found' } } });
    await assert.rejects(make(f).check('00000000'), (e) => {
      assert.ok(e instanceof VardicApiError);
      assert.ok(e instanceof Error);
      assert.equal(e.name, 'VardicApiError');
      assert.equal(e.status, 404);
      assert.equal(e.code, 'company_not_found');
      assert.equal(e.message, 'No company found');
      assert.equal(e.body.error.code, 'company_not_found');
      return true;
    });
  });

  test('falls back to http_error when the body is not the usual shape', async () => {
    const f = mockFetch({ status: 502, invalidJson: true });
    await assert.rejects(make(f).check('00445790'), (e) => {
      assert.equal(e.status, 502);
      assert.equal(e.code, 'http_error');
      assert.equal(e.message, 'HTTP 502');
      return true;
    });
  });

  test('vat answers 503 upstream_unavailable while HMRC VAT is not open', async () => {
    const f = mockFetch({ status: 503, body: { error: { code: 'upstream_unavailable', message: 'VAT check not available yet' } } });
    await assert.rejects(make(f).vat('GB123456789'), (e) => e.status === 503 && e.code === 'upstream_unavailable');
  });

  test('keeps the quota code', async () => {
    const f = mockFetch({ status: 429, body: { error: { code: 'quota_exceeded', message: 'Monthly quota used' } } });
    await assert.rejects(make(f).check('00445790'), (e) => e.status === 429 && e.code === 'quota_exceeded');
  });

  test('lets network errors through', async () => {
    const f = mockFetch(new TypeError('fetch failed'));
    await assert.rejects(make(f).check('00445790'), TypeError);
  });
});
