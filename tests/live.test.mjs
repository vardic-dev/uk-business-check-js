// Optional smoke test against the public sandbox. Skipped unless VARDIC_TEST_KEY is set
// to a vd_test_ key (free at https://vardic.dev/signup). Sandbox calls are never counted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BusinessCheck, VardicApiError } from '../index.js';

const key = process.env.VARDIC_TEST_KEY;
const skip = key ? false : 'set VARDIC_TEST_KEY to a vd_test_ key to run';

test('sandbox: check returns a company', { skip }, async () => {
  const api = new BusinessCheck({ apiKey: key, baseUrl: process.env.VARDIC_BASE_URL });
  const { data } = await api.check('00445790');
  assert.ok(data.company.name);
});

test('sandbox: 00000000 gives company_not_found', { skip }, async () => {
  const api = new BusinessCheck({ apiKey: key, baseUrl: process.env.VARDIC_BASE_URL });
  await assert.rejects(api.check('00000000'), (e) => e instanceof VardicApiError && e.code === 'company_not_found');
});
