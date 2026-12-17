// Renders the built package as a Server Component and prints the React
// Server Components payload. Run under the react-server condition with the
// loader from register.mjs; scripts/check-dist.mjs runs it.
import { PassThrough } from 'node:stream';
import { text } from 'node:stream/consumers';
import { createElement } from 'react';
import { renderToPipeableStream } from 'react-server-dom-webpack/server';
import { Mint, USD } from '@bloombug/money';
import { MintProvider, MoneyText } from '@bloombug/react-money';

const { Money } = new Mint({ currencies: { USD }, defaultCurrency: USD });

// Client references resolve through this manifest; each id is the file URL.
const manifest = new Proxy(
  {},
  { get: (_, id) => ({ id, chunks: [], name: '*' }) }
);

const tree = createElement(
  'main',
  null,
  createElement(MoneyText, { money: Money('1234.5'), className: 'total' }),
  createElement(MintProvider, null)
);

const out = new PassThrough();
renderToPipeableStream(tree, manifest, {
  onError: (error) => {
    console.error(error);
    process.exitCode = 1;
  },
}).pipe(out);
process.stdout.write(await text(out));
