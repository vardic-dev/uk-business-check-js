# Contributing

Thanks for helping. Bug reports and small, focused pull requests are welcome.

## Set up

You need Node 18 or newer. There are no dependencies to install.

```sh
npm test
```

Tests use the built-in `node:test` runner with a mocked `fetch`, so they need no network or API key. To also run the live smoke test against the sandbox, set `VARDIC_TEST_KEY` to a `vd_test_` key:

```sh
VARDIC_TEST_KEY=vd_test_... npm test
```

## Pull requests

- Keep the package free of runtime dependencies.
- Add or update a test for every change in behaviour.
- Update `index.d.ts` and the README when you change the public API.
- Add a line under "Unreleased" in `CHANGELOG.md`.

Questions about the API itself: hello@vardic.dev. Security problems: see `SECURITY.md`.
