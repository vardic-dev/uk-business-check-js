# Changelog

All notable changes to this package are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

<!-- Version badges for npm are left out of the README on purpose: add one once the first release is published, because it shows "not found" until then. -->

## [Unreleased]

## [1.1.2] - 2026-11-29

### Changed
- Published on npm as `@vardic/uk-business-check`.

## [1.1.1] - 2026-11-29

### Added

- Unit tests with mocked HTTP for every public method, error mapping and webhook verification, plus an optional live smoke test against the sandbox (set `VARDIC_TEST_KEY`).
- GitHub Actions: CI on Node 18, 20 and 22, and a publish workflow for releases.
- Runnable examples in `examples/`.
- SECURITY.md, CONTRIBUTING.md, issue templates and Dependabot for actions.

### Changed

- `search()` result type in `index.d.ts` now includes `incorporatedOn` and `postcode` and allows a null status.
- Package description, keywords and doc comments now describe what the API does today (VAT validation is not open yet).
- README: clearer examples and setup.
- Package metadata: `files`, `bugs`, `homepage`, `repository`, keywords and `engines`.

### Fixed

- verifyWebhook now works on Node 18, which has no global `crypto` (the check falls back to `node:crypto`).
- `check()` no longer relies on `URLSearchParams.size`, which Node 18 does not have, so requests with a VAT, EORI or include option work on Node 18.

## [1.1.0] - 2026-11-29

- First public release.

[Unreleased]: https://github.com/vardic-dev/uk-business-check-js/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/vardic-dev/uk-business-check-js/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/vardic-dev/uk-business-check-js/releases/tag/v1.1.0
