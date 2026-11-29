# UK business check API for JavaScript

[![npm](https://img.shields.io/npm/v/@vardic/uk-business-check)](https://www.npmjs.com/package/@vardic/uk-business-check) [![CI](https://github.com/vardic-dev/uk-business-check-js/actions/workflows/ci.yml/badge.svg)](https://github.com/vardic-dev/uk-business-check-js/actions/workflows/ci.yml) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

Check any UK company with one call: Companies House status, filings and overdue flags, charity status, an optional EORI check, and plain risk flags on top.

```js
import { BusinessCheck } from '@vardic/uk-business-check';

const api = new BusinessCheck(); // reads VARDIC_API_KEY
const { data } = await api.check('00445790'); // Tesco PLC

console.log(data.company.name, data.company.status, data.company.ageYears);
console.log('Accounts overdue:', data.company.accounts.overdue);
console.log('Charity:', data.charity?.found);
console.log('Risk:', data.risk);
for (const f of data.flags) console.log(f.severity, f.message);
```

## Install

```sh
npm install @vardic/uk-business-check
```

No dependencies. Needs a global `fetch`: Node 18+, Deno, Bun or an edge runtime.

## What you get

- **Company check** (`check`): status, type, age, SIC codes, registered office, accounts and confirmation statement due dates with overdue flags, insolvency and charge flags, the latest filings, and officer and PSC counts. Add `include: ['officers', 'psc', 'charges', 'filings']` for the full lists.
- **Charity status** from the Charity Commission register, matched by company number.
- **EORI check** (`eori`, or `check(number, { eori })`) for UK (GB) EORI numbers, from HMRC.
- **Search** companies by name (`search`, up to 10 matches).
- **Risk flags**: `risk` is `none`, `low`, `medium` or `high`, with a readable reason for each flag.
- **Watches** (`watch`): signed webhooks when a company's status, filings, charges, officers or risk change, or when it appears in a Gazette insolvency notice.

```js
const { data: matches } = await api.search('tesco');
const { data: eori } = await api.eori('GB123456789000');
console.log(eori.valid);
```

UK VAT number checks are not open yet: until they are, `data.vat` is `null` and `vat()` throws a 503 that is not counted.

## Sandbox key

Every account gets a `vd_test_` key as well as a live key. It returns made-up data for any company number and is never counted. Number `00000000` returns `company_not_found`.

## Webhooks

```js
await api.watch('00445790', 'https://example.com/hooks/vardic');

import { verifyWebhook } from '@vardic/uk-business-check';
const ok = await verifyWebhook(rawBody, req.headers['vardic-signature'], process.env.VARDIC_WEBHOOK_SECRET);
```

Watches need a live key. Event types and payloads: https://vardic.dev/docs/webhooks

## Errors

Failed calls throw `VardicApiError` with `status` and `code`, for example `company_not_found` (404), `quota_exceeded` (429) or `upstream_unavailable` (503). Calls that fail with 503 are not counted.

## Pricing

Free plan: 50 checks a month, no card needed. Paid plans start at £29 a month for 1,000 checks. See https://vardic.dev/pricing

## Links

- Get a free key: https://vardic.dev/signup
- API docs: https://vardic.dev/docs/business
- Python client: https://github.com/vardic-dev/uk-business-check-python
- Examples: [examples/](examples/)
- Changelog: [CHANGELOG.md](CHANGELOG.md)
- Contributing: [CONTRIBUTING.md](CONTRIBUTING.md)
- Security: [SECURITY.md](SECURITY.md)

## Data

Contains public sector information licensed under the Open Government Licence v3.0, from Companies House and the Charity Commission. EORI data from HMRC. Not affiliated with or endorsed by Companies House, HMRC or the Charity Commission.

## Licence

MIT. Made by [Vardic](https://vardic.dev).
