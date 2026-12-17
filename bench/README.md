# Benchmarks

Speed benchmarks for `@bloombug/react-money`: rendering 1,000 prices on the
server and in the browser, with each way the package offers of formatting
them, next to plain strings and `money.format()` for comparison.

These don't run in CI.

## Running

```shell
npm ci
NODE_ENV=production npm run bench   # builds, then runs vitest bench
```

It builds first and loads the package from `dist/`, so it measures the code
that ships, not `src/`. `NODE_ENV=production` measures React's production
build, as your users get it; leave it out to measure the development build.

## What's measured

Every scenario renders a list of 1,000 prices in USD and CAD:

| Row                                         | Each price is rendered with                                 |
| ------------------------------------------- | ----------------------------------------------------------- |
| strings (React only)                        | a precomputed string: React's own cost                      |
| money.format()                              | `money.format()` in the list's render                       |
| MoneyText                                   | `<MoneyText money={money} />`                               |
| MoneyText with options                      | `<MoneyText>` with a new `options` object on every render   |
| useMoneyFormatter() once                    | one `useMoneyFormatter()` for the whole list                |
| useMoneyFormatter() per row                 | a row component that calls `useMoneyFormatter()`            |
| useMoneyFormatter() per row, inline options | the same, with a new `options` object on every render       |
| useMint() per row                           | a row component that calls `useMint()` and `money.format()` |

The scenarios are `renderToString` (server), mounting with `createRoot` in
jsdom (client), and rendering the mounted list again with the same Money.
jsdom is slower than a browser, so compare client rows with each other rather
than reading them as browser timings.
