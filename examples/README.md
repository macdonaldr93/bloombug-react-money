# Examples

- [Getting started](./getting-started): renders a cart on the server, with
  prices from an API in Shopify's `MoneyV2` shape, a tax line and a total.

Each one installs this checkout, not the published package, so build the
library first:

```shell
npm ci && npm run build
cd examples/getting-started
npm ci
npm start
```
