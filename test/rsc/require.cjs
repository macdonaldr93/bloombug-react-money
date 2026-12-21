// Requires the CommonJS build the way a Server Components bundler does: with
// react-server-dom-webpack's register hook, every module that starts with
// 'use client' becomes client references. Prints each export and its type;
// run under the react-server condition by scripts/check-dist.mjs.
require('react-server-dom-webpack/node-register')();

// Through the register hook these are client references, not what the
// source types say, so only $$typeof is read.
const library = /** @type {Record<string, { $$typeof: symbol }>} */ (
  /** @type {unknown} */ (require('@bloombug/react-money'))
);

for (const name of Object.keys(library).sort()) {
  const value = library[name];
  console.log(`${name} ${String(value.$$typeof)}`);
}
