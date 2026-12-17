import { CAD, Mint, USD } from '@bloombug/money';
import {
  MintProvider,
  MoneyText,
  useMint,
  useMoneyFormatter,
} from '@bloombug/react-money';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';

// Set the locale from the request or the user's settings, so the server and
// the browser format the same way.
const mint = new Mint({
  currencies: { CAD, USD },
  defaultCurrency: CAD,
  defaultLocale: 'en-CA',
});

// Cart lines as an API sends them: Shopify's MoneyV2 shape.
const lines = [
  { title: 'Maple syrup', price: { amount: '12.99', currencyCode: 'CAD' } },
  { title: 'Tea towel', price: { amount: '8.50', currencyCode: 'CAD' } },
  { title: 'Toque', price: { amount: '24', currencyCode: 'CAD' } },
];

function Cart() {
  const { fromJSON, sum } = useMint();
  const price = useMoneyFormatter();
  const prices = lines.map((line) => fromJSON(line.price));
  const subtotal = sum(prices);
  const tax = subtotal.multiply('0.13').round();

  return h(
    'table',
    null,
    h(
      'tbody',
      null,
      lines.map((line, i) =>
        h(
          'tr',
          { key: line.title },
          h('td', null, line.title),
          h('td', null, price(prices[i]))
        )
      ),
      h(
        'tr',
        null,
        h('td', null, 'HST'),
        h('td', null, h(MoneyText, { money: tax }))
      ),
      h(
        'tr',
        null,
        h('th', null, 'Total'),
        h(
          'th',
          null,
          h(MoneyText, { money: subtotal.add(tax), className: 'total' })
        )
      )
    )
  );
}

// In an app, MintProvider goes at the root and the browser hydrates this HTML.
const html = renderToString(h(MintProvider, { mint }, h(Cart)));
console.log(html.replaceAll('</tr>', '</tr>\n'));
