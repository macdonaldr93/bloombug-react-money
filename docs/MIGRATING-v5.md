# Upgrading from v4 to v5

v5 follows [@bloombug/money v5](https://macdonaldr93.github.io/bloombug-money/#/MIGRATING-v5),
which rewrote the core. Read its migration guide first: most of the work of
upgrading is there, in how you create and read Money. This guide covers the
React side.

The ideas are the same: a `MintProvider` at the root, hooks to reach the Mint,
and `MoneyText` to show Money. What changed:

- `useMint()` returns the Mint itself, and the Mint's methods replace
  `useMoney()`.
- `MoneyText` takes Money only, through a `money` prop, and passes other props
  to its `<span>`.
- @bloombug/money is a peer dependency and is no longer re-exported.

> **Check every amount you pass to `Money()`.** v4 read `Money(1999)` as
> $19.99; v5 reads it as $1,999.00, and nothing throws. The same goes for
> `<MoneyText amount={1999} />` and `formatMoney(1999)`: as you rewrite them,
> use `fromMinor(1999)` or `Money('19.99')`. See
> [Amounts are major units](https://macdonaldr93.github.io/bloombug-money/#/MIGRATING-v5?id=amounts-are-major-units).

## Quick reference

| v4                                                  | v5                                                                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `import { Mint, USD } from '@bloombug/react-money'` | `import { Mint, USD } from '@bloombug/money'`                                                                                  |
| `<MintProvider mint={new Mint()}>`                  | `const mint = new Mint({ currencies, defaultCurrency: USD, defaultLocale: 'en-US' })`, once, then `<MintProvider mint={mint}>` |
| No provider: a default Mint                         | `useMint()` throws outside a `MintProvider`                                                                                    |
| `const { mint } = useMint()`                        | `const mint = useMint()`                                                                                                       |
| `const { Money } = useMoney()`                      | `const { Money } = useMint()`                                                                                                  |
| `formatMoney(1999)`                                 | `fromMinor(1999).format()`; **silent:** `Money(1999)` is $1,999.00                                                             |
| `formatMoney(amount, currency, locales, options)`   | `Money(amount, currency).format(locales, options)`                                                                             |
| `formatMoney` in a list                             | `const format = useMoneyFormatter(locales, options)`                                                                           |
| `useExchange()`, documented but never exported      | An `Exchange` from @bloombug/money in your own state                                                                           |
| `<MoneyText amount={1999} currency="CAD" />`        | `<MoneyText money={fromMinor(1999, 'CAD')} />`                                                                                 |
| `<MoneyText amount={money} />`                      | `<MoneyText money={money} />`                                                                                                  |
| `<MoneyText amount={m} currencyDisplay="code" />`   | `<MoneyText money={m} options={{ currencyDisplay: 'code' }} />`                                                                |
| `IMintContext`                                      | Removed: `useMint()` returns a `Mint`                                                                                          |
| React 16+, Node 12+                                 | React 18.3+, Node 22.12+                                                                                                       |
| `@bloombug/jest-money`                              | Assert on `String(money)` or `format()` output                                                                                 |

## Installing

@bloombug/money is now a peer dependency, so install it next to this
package. Import Mint, currencies, errors and types from it directly: v4
re-exported all of them, and v5 doesn't.

```shell
npm install @bloombug/react-money@5 @bloombug/money@5
```

```tsx
// v4: import { Mint, USD, MoneyText } from '@bloombug/react-money';
import { Mint, USD } from '@bloombug/money';
import { MoneyText } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const { Money } = new Mint({
  currencies: { USD },
  defaultCurrency: USD,
  defaultLocale: 'en-US',
});

renderToString(<MoneyText money={Money('5')} />); // => '<span>$5.00</span>'
```

## MintProvider

v4 created a default Mint when the module loaded, so hooks used outside a
provider quietly got USD in `en-US`. A v5 Mint needs `currencies`, so there's
no default: `useMint()` outside a `MintProvider` throws, and `mint` is
required. Set `defaultLocale` while you're there; see
[Locales and server rendering](README.md#locales-and-server-rendering).

```tsx
import { Mint, currencies } from '@bloombug/money';
import { MintProvider, useMint } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

// v4: new Mint()
const mint = new Mint({
  currencies,
  defaultCurrency: 'USD',
  defaultLocale: 'en-US',
});

function Price() {
  return useMint().Money('5').format();
}

const app = (
  <MintProvider mint={mint}>
    <Price />
  </MintProvider>
);

renderToString(app); // => '$5.00'
renderToString(<Price />); // throws Error
```

`children` is any React node, where v4 accepted a single element, string or
number.
The provider also renders less: in v4 every component that read the Mint
rendered again whenever the provider's parent did; in v5 they don't, as long
as you pass the same Mint.

## useMint and useMoney

`useMint()` returned `{ mint }`; it now returns the Mint. `useMoney()` is
gone: it returned the Mint's methods, and v5's are bound, so destructure them
from `useMint()` instead:

```tsx
import { Mint, USD } from '@bloombug/money';
import { MintProvider, useMint } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const mint = new Mint({
  currencies: { USD },
  defaultCurrency: USD,
  defaultLocale: 'en-US',
});

function Prices() {
  // v4: const { mint } = useMint(); const { Money, formatMoney } = useMoney();
  const { Money, fromMinor } = useMint();
  // v4: formatMoney(1999)
  const cents = fromMinor(1999).format();
  // v4: formatMoney('5.00', 'USD', 'en-US', { currencyDisplay: 'code' })
  const code = Money('5', 'USD').format('en-US', { currencyDisplay: 'code' });
  return `${cents} ${code}`;
}

const app = (
  <MintProvider mint={mint}>
    <Prices />
  </MintProvider>
);

renderToString(app); // => '$19.99 USD 5.00'
```

`formatMoney` guessed what its second and third arguments were: a currency,
a locale or options. Its replacements take one shape each: `format(locales?,
options?)` on Money, and `useMoneyFormatter(locales?, options?)`, which
returns a function for formatting many amounts with the same settings.

## useExchange

v4's Mint held an exchange, and v4's README documented a `useExchange()` that
returned it, but the package never exported it. A v5 Mint
doesn't: conversion is an `Exchange` you build from a `RateProvider`. Keep it
wherever your app keeps other shared data; see
[Exchange rates](README.md#exchange-rates).

## MoneyText

`MoneyText` takes Money only, as `money`. v4 also took a raw amount and a
currency, read with the provider's Mint. Create the Money yourself, with
`fromMinor` for minor units:

```tsx
import { Mint, CAD } from '@bloombug/money';
import { MoneyText } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const { Money, fromMinor } = new Mint({
  currencies: { CAD },
  defaultCurrency: CAD,
  defaultLocale: 'en-CA',
});

// v4: <MoneyText amount={1999} />
renderToString(<MoneyText money={fromMinor(1999)} />); // => '<span>$19.99</span>'
// Not the same: v5 reads 1999 as dollars
renderToString(<MoneyText money={Money(1999)} />); // => '<span>$1,999.00</span>'
```

Format options move into `options`, so that the rest of the props can go to
the `<span>`. v4 only passed `className` and `style`; v5 passes everything
else too, including `id`, `aria-*`, `data-*`, event handlers and `ref`.

```tsx
import { Mint, CAD } from '@bloombug/money';
import { MoneyText } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const { Money } = new Mint({
  currencies: { CAD },
  defaultCurrency: CAD,
  defaultLocale: 'en-CA',
});
const money = Money('10');

// v4: <MoneyText amount={money} currencyDisplay="code" className="price" />
const text = (
  <MoneyText
    money={money}
    options={{ currencyDisplay: 'code' }}
    className="price"
  />
);

renderToString(text); // => '<span class="price">CAD 10.00</span>'
```

With no `locales`, `MoneyText` uses the defaultLocale of the Mint that created
the Money. It no longer reads a provider at all, which is why it can run in
[Server Components](README.md#server-components).

## Server rendering

v4 had no `'use client'` directives, so under Next.js App Router every import
of it needed a client component. v5 marks the provider and hooks as client
code and leaves `MoneyText` server-safe. If you added a client wrapper only to
import `MoneyText`, you can remove it. Money still can't be passed from a
Server Component to a Client Component: pass `toJSON()` and read it with
`fromJSON`.

## Testing

`@bloombug/jest-money` was written for v4 and doesn't support v5. Assert on
`String(money)`, which is the exact amount and code such as `'19.99 USD'`, or
on `format()` output; see [Testing](README.md#testing).

## Runtimes and packaging

- React 18.3 or later, including 19. React 16 and 17 are no longer supported.
- Node 22.12 or later, and the browsers @bloombug/money supports.
- The package ships ESM (`dist/index.js`), CommonJS (`dist/index.cjs`) and
  types for both, through `exports`. Deep imports into `dist` aren't
  supported.
