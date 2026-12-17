# Examples

- [Getting started](./getting-started): renders a cart on the server, with
  prices from an API in Shopify's `MoneyV2` shape, a tax line and a total.

To run one against this checkout instead of the published package, build the
library first:

```shell
npm ci && npm run build
cd examples/getting-started
npm install --no-save ../..
npm start
```
