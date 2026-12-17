# @bloombug/react-money

React components and hooks for
[@bloombug/money](https://macdonaldr93.github.io/bloombug-money/).

```shell
npm install @bloombug/react-money @bloombug/money
```

Works with React 18.3 or 19 and @bloombug/money 5, in the browsers and
Node versions @bloombug/money supports (Node 22.12 or later). Upgrading from
v4? Read the [migration guide](MIGRATING-v5.md).

The package is small: everything together is about 750 B minified and
brotlied, on top of React and @bloombug/money, which are peer dependencies.

## Concepts

@bloombug/money does the work: a `Mint` creates `Money` and formats it. This
package puts a Mint where your components can reach it:

- `MintProvider` makes a Mint available to the components below it.
- `useMint()` returns that Mint, so a component can create Money with
  `Money()`, `fromJSON()` and the rest.
- `useMoneyFormatter()` returns a function that formats Money, for lists and
  tables.
- `MoneyText` shows Money as text. It reads no context, so it also works in
  Server Components.

The locale lives in the Mint. `format()`, `useMoneyFormatter()` and
`MoneyText` all use a Mint's `defaultLocale` unless you pass another, so the
server and the browser agree. `format()` and `MoneyText` use the Mint that
made the Money; `useMoneyFormatter()` uses the provider's.

## Getting started

Create the Mint once, outside your components, and put a `MintProvider` at
the root of your app:

```tsx
import { Mint, CAD, USD } from '@bloombug/money';
import { MintProvider, MoneyText, useMint } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const mint = new Mint({
  currencies: { CAD, USD },
  defaultCurrency: USD,
  defaultLocale: 'en-US',
});

function Price() {
  const { Money } = useMint();
  return <MoneyText money={Money('19.99')} />;
}

const app = (
  <MintProvider mint={mint}>
    <Price />
  </MintProvider>
);

renderToString(app); // => '<span>$19.99</span>'
```

Always set `defaultLocale`. It defaults to `'en-US'`, which is the same on the
server and in the browser, but probably not what all your visitors read. See
[Locales and server rendering](#locales-and-server-rendering).

## MintProvider

`<MintProvider mint={mint}>` makes `mint` available to `useMint()` and
`useMoneyFormatter()` in every component below it.

The Mint is the context value itself, and React compares it by identity, so
re-rendering the provider with the same Mint doesn't re-render the components
that read it. A Mint is frozen, so they miss nothing. Create the Mint once: at module level in a single-locale app,
or once per locale (see [Frameworks](#frameworks)). A new Mint on every render
would re-render every component that reads it.

Providers nest, and a component gets the nearest one. Money remembers the Mint
that made it, so Money from an inner and an outer Mint can be combined only if
the two Mints agree on `roundingMode`, `divisionPrecision` and
`defaultLocale`; otherwise `add()`, `subtract()` and `ratio()` throw
`MintMismatchError`. A formatter from `useMoneyFormatter()` formats any Money
with its provider's Mint, so inside an `fr` provider it shows Money from
`us` in French; `MoneyText` and `format()` show it as `us` would.

```tsx
import { Mint, EUR, USD } from '@bloombug/money';
import { MintProvider, useMint } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const us = new Mint({ currencies: { EUR, USD }, defaultLocale: 'en-US' });
const fr = new Mint({ currencies: { EUR, USD }, defaultLocale: 'fr-FR' });

function Locale() {
  return <i>{useMint().defaultLocale}</i>;
}

const app = (
  <MintProvider mint={us}>
    <Locale />
    <MintProvider mint={fr}>
      <Locale />
    </MintProvider>
  </MintProvider>
);

renderToString(app); // => '<i>en-US</i><i>fr-FR</i>'
us.Money('1', 'EUR').add(fr.Money('1', 'EUR')); // throws MintMismatchError
```

`mint` must have a Mint's `Money()` and `formatter()` methods; anything else
throws `TypeError`.

## useMint

`useMint()` returns the Mint from the nearest `MintProvider`. The Mint's
methods are bound, so destructure what you need:

```tsx
import { Mint, USD, type MoneyV2 } from '@bloombug/money';
import { MintProvider, MoneyText, useMint } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const mint = new Mint({
  currencies: { USD },
  defaultCurrency: USD,
  defaultLocale: 'en-US',
});

function Total({ lines }: { lines: MoneyV2[] }) {
  const { fromJSON, sum } = useMint();
  return <MoneyText money={sum(lines.map(fromJSON))} />;
}

const lines = [
  { amount: '19.99', currencyCode: 'USD' },
  { amount: '5.01', currencyCode: 'USD' },
];
const app = (
  <MintProvider mint={mint}>
    <Total lines={lines} />
  </MintProvider>
);

renderToString(app); // => '<span>$25.00</span>'
renderToString(<Total lines={lines} />); // throws Error
```

Outside a `MintProvider` it throws an `Error`:
`useMint() must be used inside <MintProvider>`.

## useMoneyFormatter

`useMoneyFormatter(locales?, options?)` returns a function that formats Money
like `money.format(locales, options)`, but with the provider's Mint. It's the
Mint's
[`formatter()`](https://macdonaldr93.github.io/bloombug-money/#/?id=formatting-many-amounts),
which checks the locales and options once rather than on every call, so use
it for lists and tables:

```tsx
import { Mint, EUR, USD, type Money } from '@bloombug/money';
import { MintProvider, useMoneyFormatter } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const mint = new Mint({
  currencies: { EUR, USD },
  defaultCurrency: USD,
  defaultLocale: 'en-US',
});

function Prices({ prices }: { prices: Money[] }) {
  const asCode = useMoneyFormatter(undefined, { currencyDisplay: 'code' });
  return prices.map(asCode).join(', ');
}

const prices = [mint.Money('5'), mint.Money('1234.5', 'EUR')];
const app = (
  <MintProvider mint={mint}>
    <Prices prices={prices} />
  </MintProvider>
);

renderToString(app); // => 'USD 5.00, EUR 1,234.50'
```

Leave `locales` out to use the Mint's `defaultLocale`. A locale tag Intl
rejects throws `RangeError` while rendering, and options in the place of
`locales` throw `TypeError`, as they do for `format()`.

Components under the same Mint that ask for the same locales and options
share one formatter, so a `useMoneyFormatter()` in every row of a list makes
one formatter, not one per row (see [Performance](#performance)). Options are
compared by value: an inline `{ currencyDisplay: 'code' }`, new on every
render, still finds the shared formatter. Each Mint keeps the 100 formatters
it used most recently, so the function stays the same from one render to the
next unless an app uses more than 100 settings at once. Locales passed as
`Intl.Locale` objects aren't shared: each call makes its own formatter.

## MoneyText

`<MoneyText money={money} />` renders `money.format()` in a `<span>`:

| Prop      | Type                    | Meaning                                                          |
| --------- | ----------------------- | ---------------------------------------------------------------- |
| `money`   | `Money`                 | Required. The Money to show.                                     |
| `locales` | `string \| string[]`    | Locale tags for `format()`. Default: the Mint's `defaultLocale`. |
| `options` | `CurrencyFormatOptions` | `Intl.NumberFormat` options, as for `format()`.                  |

Every other prop goes to the `<span>`: `className`, `style`, `id`, `title`,
`aria-*`, `data-*`, event handlers and `ref`. It takes no children.

```tsx
import { Mint, CAD } from '@bloombug/money';
import { MoneyText } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const { Money } = new Mint({
  currencies: { CAD },
  defaultCurrency: CAD,
  defaultLocale: 'en-CA',
});
const price = Money('1234.5');

renderToString(<MoneyText money={price} className="price" />); // => '<span class="price">$1,234.50</span>'
renderToString(<MoneyText money={price} locales="fr-CA" />); // => '<span>1 234,50 $</span>'
renderToString(<MoneyText money={price} locales="en-US" />); // => '<span>CA$1,234.50</span>'
```

`MoneyText` formats with the Money's own Mint, the one that created it, not
the nearest `MintProvider`'s. It doesn't need a provider at all, which is what
lets it run in Server Components. Anything that isn't Money throws
`TypeError`, including a `MoneyV2` object: read those with `fromJSON` first.

Screen readers read the formatted text as it is. A symbol such as `$` is
used by many currencies, so when your page shows more than one of them, show
the code or the name instead:

```tsx
import { Mint, CAD, USD } from '@bloombug/money';
import { MoneyText } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const { Money } = new Mint({
  currencies: { CAD, USD },
  defaultLocale: 'en-CA',
});
const price = Money('5', 'USD');
const name = { currencyDisplay: 'name' } as const;

renderToString(<MoneyText money={price} />); // => '<span>US$5.00</span>'
renderToString(<MoneyText money={price} options={name} />); // => '<span>5.00 US dollars</span>'
```

## Locales and server rendering

When React hydrates server-rendered HTML, the text the browser renders must
match the server's exactly, or React reports a hydration error and renders
the page again on the client.

`format()` never reads the runtime's locale: with no `locales`, it uses the
Mint's `defaultLocale`. So server and browser format alike as long as they
build the Mint with the same settings. To show each visitor their own locale,
choose it on the server, from the `Accept-Language` header or the user's
settings, and pass it to the browser with the page. Pick it from the locales
you support rather than passing the header through: it's input from the
visitor, and each new tag builds its own `Intl.NumberFormat`. Don't read
`navigator.language` while rendering: the server has no such value, so the
first render in the browser would differ from the server's.

```ts
import { Mint, currencies } from '@bloombug/money';

// Call with the same locale on the server and in the browser.
export function createMint(locale: string) {
  return new Mint({
    currencies,
    defaultCurrency: 'USD',
    defaultLocale: locale,
  });
}

createMint('fr-CA').Money('5').format(); // => '5,00 $ US'
```

Node and each browser format with their own copy of the Unicode locale data
(CLDR), and versions differ. Most output is the same everywhere, but details
such as the kind of space before a currency sign have changed between
versions. If a mismatch comes from that, keep Node and your users' browsers
current; as a last resort, pass `suppressHydrationWarning` to that
`MoneyText`. It applies to that one element only, and React keeps the
server's text until the next render.

## Server Components

`MoneyText` works in Server Components. `MintProvider`, `useMint()` and
`useMoneyFormatter()` read React context, so they're client code. The package
marks them with `'use client'`, and you import everything from
`@bloombug/react-money` either way.

A Mint and Money can't be passed from a Server Component to a Client
Component: props that cross that boundary must be plain data, and Money's
state is private. Pass `money.toJSON()` and read it with `fromJSON` in the
client. For the same reason, render `MintProvider` from a client component of
your own that creates the Mint, and pass it the locale. See
[Frameworks](#frameworks), and
[Server-rendered apps](https://macdonaldr93.github.io/bloombug-money/#/INTEGRATIONS?id=server-rendered-apps)
in the @bloombug/money docs.

## Frameworks

### Next.js App Router

Choose the locale in the root layout and pass it to a client component that
creates the Mint and the provider:

```tsx no-run
// app/providers.tsx
'use client';

import { useMemo, type ReactNode } from 'react';
import { MintProvider } from '@bloombug/react-money';
import { createMint } from '@/lib/money';

export function Providers({
  locale,
  children,
}: {
  locale: string;
  children: ReactNode;
}) {
  const mint = useMemo(() => createMint(locale), [locale]);
  return <MintProvider mint={mint}>{children}</MintProvider>;
}
```

```tsx no-run
// app/layout.tsx (a Server Component)
import { headers } from 'next/headers';
import { Providers } from './providers';
import { localeFrom } from '@/lib/locale';

export default async function RootLayout({ children }) {
  const locale = localeFrom((await headers()).get('accept-language'));
  return (
    <html lang={locale}>
      <body>
        <Providers locale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
```

`createMint` is the function from
[Locales and server rendering](#locales-and-server-rendering); `localeFrom` is
yours. A Server Component that shows money can use `MoneyText` with Money
from a Mint it creates itself with the same locale.

### React Router

In framework mode, return the locale from the root route's loader and create
the Mint from it:

```tsx no-run
// app/root.tsx
import { useMemo } from 'react';
import { Outlet, useLoaderData } from 'react-router';
import { MintProvider } from '@bloombug/react-money';
import { createMint } from './money';
import { localeFrom } from './locale';

export function loader({ request }) {
  return { locale: localeFrom(request.headers.get('accept-language')) };
}

export default function App() {
  const { locale } = useLoaderData<typeof loader>();
  const mint = useMemo(() => createMint(locale), [locale]);
  return (
    <MintProvider mint={mint}>
      <Outlet />
    </MintProvider>
  );
}
```

### Vite and other client-only apps

Without server rendering there is nothing to hydrate, so the browser's locale
is fine. Read it once, outside your components:

```tsx no-run
// src/main.tsx
import { createRoot } from 'react-dom/client';
import { MintProvider } from '@bloombug/react-money';
import { createMint } from './money';
import { App } from './App';

const mint = createMint(navigator.language);

createRoot(document.getElementById('root')!).render(
  <MintProvider mint={mint}>
    <App />
  </MintProvider>
);
```

## Exchange rates

Conversion isn't part of this package. Keep an `Exchange` from
@bloombug/money wherever your app keeps other shared data, and show the
result:

```tsx
import { Exchange, Mint, StaticRateProvider, CAD, USD } from '@bloombug/money';
import { MoneyText } from '@bloombug/react-money';
import { renderToString } from 'react-dom/server';

const { Money } = new Mint({
  currencies: { CAD, USD },
  defaultCurrency: USD,
  defaultLocale: 'en-CA',
});
const exchange = new Exchange(
  new StaticRateProvider({ USD: { CAD: '1.3542' } })
);
const inCAD = exchange.convert(Money('10'), 'CAD').round();

renderToString(<MoneyText money={inCAD} />); // => '<span>$13.54</span>'
```

When rates refresh, build a new `Exchange` and put it in state, so the
components that use it render again. See
[Live rates](https://macdonaldr93.github.io/bloombug-money/#/?id=live-rates).

## Testing

Render inside a `MintProvider` with the Mint your app uses, in `StrictMode`
like your app. Compare with `format()` output rather than typing the
expected text: `Intl` puts no-break spaces in some output, such as `fr-CA`.

```tsx
import { Mint, CAD } from '@bloombug/money';
import { MintProvider, MoneyText } from '@bloombug/react-money';
import { render } from '@testing-library/react';
import { StrictMode } from 'react';

const mint = new Mint({
  currencies: { CAD },
  defaultCurrency: CAD,
  defaultLocale: 'fr-CA',
});
const price = mint.Money('1234.5');
const ui = (
  <StrictMode>
    <MintProvider mint={mint}>
      <MoneyText money={price} />
    </MintProvider>
  </StrictMode>
);

render(ui).container.textContent === price.format(); // => true
```

## Performance

Times to render a list of 1,000 prices, from
`NODE_ENV=production npm run bench` with React 19 and @bloombug/money 5.0.1 on
Node 24 and an Apple M5 Pro: the mean of each row, for some of the bench's
rows. Client times are in jsdom, which is slower than a browser, so compare
them with each other.

| Row                         | Each price rendered with                     | Server | Mount  | Re-render |
| --------------------------- | -------------------------------------------- | ------ | ------ | --------- |
| strings (React only)        | A precomputed string: React's own cost       | 0.1 ms | 1.5 ms | 0.1 ms    |
| useMoneyFormatter() once    | One `useMoneyFormatter()` for the list       | 0.3 ms | 1.7 ms | 0.3 ms    |
| money.format()              | `money.format()` in the list's render        | 0.4 ms | 1.8 ms | 0.4 ms    |
| useMoneyFormatter() per row | `useMoneyFormatter()` in each row            | 0.5 ms | 2.1 ms | 0.6 ms    |
| MoneyText                   | `<MoneyText money={money} />`                | 0.6 ms | 3.4 ms | 0.7 ms    |
| MoneyText with options      | `<MoneyText>` with new `options` each render | 0.5 ms | 3.3 ms | 0.6 ms    |

On the server most of the time is formatting; on mount, React's own work is.
A `useMoneyFormatter()` in each row costs 0.2 ms more than one for the list.
See [bench/README.md](../bench/README.md) to run them yourself.

## Errors

| Thrown by                          | Error                      | When                                                                                               |
| ---------------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------- |
| `MintProvider`                     | `TypeError`                | `mint` isn't a Mint.                                                                               |
| `useMint()`                        | `Error`                    | It's called outside a `MintProvider`.                                                              |
| `useMoneyFormatter()`, `MoneyText` | `RangeError`               | A locale tag or option `Intl` rejects, as for `format()`.                                          |
| `useMoneyFormatter()`, `MoneyText` | `InvalidRoundingModeError` | An unknown `roundingMode` option.                                                                  |
| `useMoneyFormatter()`              | `TypeError`                | Options passed in the place of `locales`.                                                          |
| `useMoneyFormatter()`              | `Error`                    | It's called outside a `MintProvider`.                                                              |
| Its formatter                      | `TypeError`                | It's called with anything but Money.                                                               |
| `MoneyText`                        | `TypeError`                | `money` isn't Money, such as a `MoneyV2` object, or is Money from another copy of @bloombug/money. |

Errors from @bloombug/money, such as `MissingCurrencyError` from `Money()`,
come through unchanged; see
[Errors](https://macdonaldr93.github.io/bloombug-money/#/?id=errors). They're
thrown while rendering, so an error boundary above the component catches them.

## Packaging

- Peer dependencies: `react` 18.3 or later (18 or 19) and `@bloombug/money` 5. There are no other dependencies.
- ESM (`dist/index.js`) and CommonJS (`dist/index.cjs`), with types for both,
  through `exports`. Deep imports into `dist` aren't supported.
- The provider and hooks are in a separate file that starts with
  `'use client'`; the entry point itself is server-safe.
- `sideEffects: false`, so bundlers drop what you don't import.
- `MintProvider`, `useMint()` and `useMoneyFormatter()` accept a Mint from
  another copy of @bloombug/money, as `npm link` or a workspace can give you.
  `MoneyText` doesn't: Money keeps its state private to its own copy, so it
  throws `TypeError`. Run `npm ls @bloombug/money` to find the copies and
  `npm dedupe` to merge them.
