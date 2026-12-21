# Security policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 5.x     | Yes       |
| 4.x     | No        |
| < 4     | No        |

Support for 4.x ended when 5.0.0 was published. See the
[migration guide](docs/MIGRATING-v5.md) for upgrading.

## Reporting a vulnerability

Please report vulnerabilities privately through GitHub's
[private vulnerability reporting](https://github.com/macdonaldr93/bloombug-react-money/security/advisories/new),
not in a public issue. Include the version, a description of the problem and,
if you can, a small example that reproduces it. You'll get a reply when the
report has been looked at, and credit in the advisory if you'd like it.

## Security model

- `MoneyText` renders text in a `<span>`, which React escapes. No prop is
  rendered as markup.
- Props other than `money`, `locales` and `options` go to the `<span>`
  unchanged, as with any element. What they contain is up to the caller.
- `MintProvider` and `MoneyText` throw `TypeError` for a Mint or Money that
  isn't from the same copy of @bloombug/money.
- `locales` and `options` go to `Intl.NumberFormat` through @bloombug/money,
  which throws for an invalid locale.

A way to run code or inject markup through `money`, `locales` or `options`
is a vulnerability; please report it as above.
