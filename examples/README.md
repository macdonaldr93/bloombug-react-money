# Examples

- [Getting started](./getting-started): a Vite app with a cart, with prices
  from an API in Shopify's `MoneyV2` shape, a tax line and a total.
  `npm run build` renders the cart on the server into `index.html`, and the
  browser hydrates it: the server and the browser format money the same way.

Each one installs this checkout, not the published package, so build the
library first:

```shell
npm ci && npm run build
cd examples/getting-started
npm ci
npm run build     # renders the cart into dist/client/index.html and prints it
npm run preview   # serves it; the browser hydrates the cart
npm run dev       # or renders it in the browser only, with hot reload
```
