# @bloombug/react-money

[![npm](https://img.shields.io/npm/v/@bloombug/react-money)](https://www.npmjs.com/package/@bloombug/react-money)
[![CI](https://img.shields.io/github/actions/workflow/status/macdonaldr93/bloombug-react-money/main.yml?branch=main&label=CI)](https://github.com/macdonaldr93/bloombug-react-money/actions/workflows/main.yml)
[![React](https://img.shields.io/npm/dependency-version/@bloombug/react-money/peer/react)](https://react.dev/)
[![License](https://img.shields.io/npm/l/@bloombug/react-money)](./LICENSE)

React components and hooks for
[@bloombug/money](https://github.com/macdonaldr93/bloombug-money): exact,
immutable money for JavaScript and TypeScript.

- **One Mint for your app.** `MintProvider` puts a Mint where every component
  can reach it, and `useMint()` returns it.
- **Formatting that hydrates.** The locale lives in the Mint, so the server
  and the browser format money the same way.
- **Server Components.** `MoneyText` needs no provider and runs on the
  server; the provider and hooks are marked `'use client'` for you.
- **Small.** About 500 B minified and brotlied, with React and
  @bloombug/money as peer dependencies.

```tsx
import { Mint, CAD, USD } from '@bloombug/money';
import { MintProvider, MoneyText, useMint } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const mint = new Mint({
  currencies: { CAD, USD },
  defaultCurrency: CAD,
  defaultLocale: 'en-CA',
});

function Total() {
  const { Money } = useMint();
  const total = Money('19.99').add(Money('5.01'));
  return <MoneyText money={total} className="total" />;
}

const app = (
  <MintProvider mint={mint}>
    <Total />
  </MintProvider>
);

renderToString(app); // => '<span class="total">$25.00</span>'
```

## Installation

```shell
npm install @bloombug/react-money @bloombug/money
```

Needs React 18.3 or 19 and @bloombug/money 5.1 or later. Ships ESM, CommonJS and
TypeScript types.

## Performance

Rendering 1,000 prices on the server takes 0.6 ms with `MoneyText` and 0.7 ms
with a `useMoneyFormatter()` in every row, against 0.4 ms calling
`money.format()` yourself. See [Performance](./docs/README.md#performance) for the numbers.

## Docs

- [Guide and API](./docs/README.md)
- [Upgrading from v4](./docs/MIGRATING-v5.md)
- [@bloombug/money](https://macdonaldr93.github.io/bloombug-money/), and its
  [React page](https://macdonaldr93.github.io/bloombug-money/#/REACT)
- [Examples](./examples)
- [Storefront example](https://github.com/macdonaldr93/bloombug-examples/tree/main/storefront):
  a Shopify-style product page and cart, with prices rendered by `MoneyText`
  and the hooks, and a Liquid section rendered by
  [@bloombug/liquidlite](https://github.com/macdonaldr93/liquidlite)
