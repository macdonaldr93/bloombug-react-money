import { CAD, Mint, USD, type Money } from '@bloombug/money';
import {
  MintProvider,
  MoneyText,
  useMint,
  useMoneyFormatter,
} from '@bloombug/react-money';
import { createElement as h, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

// Each call renders or formats 1,000 prices. Loads the package by name, so
// it measures dist/, the code that ships; `npm run bench` builds first.

const RUN = { time: 1000, warmupTime: 200 };
const N = 1000;

const mint = new Mint({
  currencies: { CAD, USD },
  defaultCurrency: USD,
  defaultLocale: 'en-US',
});
const prices: Money[] = Array.from({ length: N }, (_, i) =>
  mint.Money(
    `${i}.${String(i % 100).padStart(2, '0')}`,
    i % 2 === 1 ? CAD : USD
  )
);
const texts = prices.map((m) => m.format());

const list = (rows: ReactNode[]) =>
  h(MintProvider, { mint }, h('ul', null, rows));

// One formatter for the whole list.
function FormattedList() {
  const format = useMoneyFormatter();
  return h(
    'ul',
    null,
    prices.map((m, i) => h('li', { key: i }, format(m)))
  );
}

// A formatter per row, as when each row is its own component.
function HookRow({ money }: { money: Money }) {
  return h('li', null, useMoneyFormatter()(money));
}
function HookRowWithOptions({ money }: { money: Money }) {
  // A new options object on every render, as inline options are.
  const format = useMoneyFormatter(undefined, { currencyDisplay: 'code' });
  return h('li', null, format(money));
}
function MintRow({ money }: { money: Money }) {
  useMint();
  return h('li', null, money.format());
}

const trees = {
  'strings (React only)': () =>
    list(texts.map((t, i) => h('li', { key: i }, t))),
  'money.format()': () =>
    list(prices.map((m, i) => h('li', { key: i }, m.format()))),
  MoneyText: () =>
    list(prices.map((m, i) => h('li', { key: i }, h(MoneyText, { money: m })))),
  'MoneyText with options': () =>
    list(
      prices.map((m, i) =>
        h(
          'li',
          { key: i },
          h(MoneyText, { money: m, options: { currencyDisplay: 'code' } })
        )
      )
    ),
  'useMoneyFormatter() once': () => h(MintProvider, { mint }, h(FormattedList)),
  'useMoneyFormatter() per row': () =>
    list(prices.map((m, i) => h(HookRow, { key: i, money: m }))),
  'useMoneyFormatter() per row, inline options': () =>
    list(prices.map((m, i) => h(HookRowWithOptions, { key: i, money: m }))),
  'useMint() per row': () =>
    list(prices.map((m, i) => h(MintRow, { key: i, money: m }))),
};

type Run = () => void;

/** Times each row side by side; `bench` comes from the test context. */
function scenario(title: string, rows: Record<string, Run>) {
  test(title, { timeout: 600_000 }, async ({ bench }) => {
    await bench.compare(
      ...Object.entries(rows).map(([name, run]) => bench(name, run)),
      RUN
    );
  });
}

const map = (make: (tree: () => ReactNode) => Run) =>
  Object.fromEntries(
    Object.entries(trees).map(([name, tree]) => [name, make(tree)])
  );

scenario(
  'server: renderToString of 1,000 prices',
  map((tree) => () => void renderToString(tree()))
);

// Client rendering in jsdom: fine for comparing rows with each other, not
// for absolute numbers in a browser.
scenario(
  'client: mount 1,000 prices',
  map((tree) => () => {
    const root = createRoot(document.createElement('div'));
    flushSync(() => {
      root.render(tree());
    });
    root.unmount();
  })
);

scenario(
  'client: re-render 1,000 prices with the same Money',
  map((tree) => {
    const root = createRoot(document.createElement('div'));
    flushSync(() => {
      root.render(tree());
    });
    return () => {
      flushSync(() => {
        root.render(tree());
      });
    };
  })
);

scenario(
  'mint.formatter() uncached, as useMoneyFormatter() was before sharing',
  {
    'formatter() x 1,000': () => {
      for (let i = 0; i < N; i++) mint.formatter();
    },
    'formatter(undefined, new options) x 1,000': () => {
      for (let i = 0; i < N; i++) {
        mint.formatter(undefined, { currencyDisplay: 'code' });
      }
    },
    'money.format() x 1,000': () => {
      for (const m of prices) m.format();
    },
  }
);
