# Changelog

All notable changes to this project are documented here. The format is based
on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
follows [Semantic Versioning](https://semver.org/).

## [5.0.2] - 2026-12-20

### Changed

- Links point at the `rymacs` GitHub account, which `macdonaldr93` was
  renamed to.

## [5.0.1] - 2026-12-20

### Added

- SECURITY.md describes the security model: what `MoneyText` renders, which
  props reach the `<span>` unchanged, and what counts as a vulnerability.
- The README links the
  [storefront example](https://github.com/rymacs/bloombug-examples/tree/main/storefront),
  a product page and cart in React built with `@bloombug/money`,
  `@bloombug/react-money` and `@bloombug/liquidlite`.
- More npm keywords and a clearer description, so the package is easier to
  find.

### Changed

- `MoneyText`'s `locales` and `options` props accept `undefined`, so a value
  that may be undefined can be passed with `exactOptionalPropertyTypes` on.

## [5.0.0] - 2026-12-17

v5 supports [@bloombug/money v5](https://github.com/rymacs/bloombug-money/blob/main/CHANGELOG.md).
See [Upgrading from v4 to v5](docs/MIGRATING-v5.md) for before-and-after
examples of every change below. 4.x is no longer supported once 5.0.0 is
published.

### Breaking

- **Silent change, from @bloombug/money v5:** amounts are always major units,
  so `Money(1999)` is $1,999.00, not $19.99. Check every amount as you replace
  `formatMoney()` calls and the `amount` prop of `MoneyText`; use
  `fromMinor()` for minor units.
- @bloombug/money is a peer dependency (`^5.1.0`) and is no longer
  re-exported: import `Mint`, currencies, errors and types from it directly.
- `useMint()` returns the Mint itself instead of `{ mint }`.
- `useMint()` throws outside a `MintProvider` instead of returning a default
  Mint, and `MintProvider` throws `TypeError` when `mint` isn't a Mint.
- `useMoney()` is removed. Destructure `Money` and the Mint's other methods
  from `useMint()`, and format with `money.format()` or
  `useMoneyFormatter()`.
- `MoneyText` takes Money only, as `money`. The `amount` and `currency` props
  are removed, and format options move from top-level props into `options`.
- `MoneyText`'s types take no children; v4 ignored them too.
- `IMintContext` is removed.
- Needs React 18.3 or later and Node 22.12 or later.

### Added

- `useMoneyFormatter(locales?, options?)`, the provider's
  `mint.formatter()`, for formatting many amounts.
- `MoneyText` passes every other prop to its `<span>`, including `id`,
  `aria-*`, `data-*`, event handlers and `ref`.
- React Server Components: `MoneyText` needs no provider and runs on the
  server, and the provider and hooks are marked `'use client'`.
- React 19 types: v4's used `ReactChild`, which React 19 removed.
- `exports`, with ESM and CommonJS types for both, and `sideEffects: false`.
- React DevTools show `MintContext` and `MoneyText` by name.

### Changed

- Components that read the Mint no longer re-render when the provider's
  parent does, as long as it passes the same Mint.
- `MintProvider` takes any React node as children.

### Removed

- `useExchange()`, which v4's README documented but the package never
  exported. Use an
  `Exchange` from @bloombug/money.

Earlier releases are listed on
[GitHub](https://github.com/rymacs/bloombug-react-money/tags).

[5.0.2]: https://github.com/rymacs/bloombug-react-money/compare/v5.0.1...v5.0.2
[5.0.1]: https://github.com/rymacs/bloombug-react-money/compare/v5.0.0...v5.0.1
[5.0.0]: https://github.com/rymacs/bloombug-react-money/compare/v4.2.0...v5.0.0
