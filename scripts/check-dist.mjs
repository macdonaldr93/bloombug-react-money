// Checks the build through the package's own exports map: imports the ESM
// entry, requires the CommonJS entry, and renders with each. Then checks the
// Server Components boundary: the client module must start with its
// 'use client' directive and the index must import it rather than inline it,
// and a Server Components render must run MoneyText on the server and send
// the provider and hooks as client references, from both builds. Last, it
// checks that require() and import share one copy, and reruns itself with
// require(esm) off so the CommonJS build is rendered too.
// Fails when dist/ hasn't been built; `npm run test:dist` builds first.
/* eslint-disable @typescript-eslint/no-unsafe-assignment --
   JSON.parse(), import() and require() return any; the JSDoc casts type them. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import * as moneyEsm from '@bloombug/money';

/** @typedef {typeof import('../src/index.ts')} Library */
/** @typedef {typeof import('@bloombug/money')} MoneyLibrary */
/** @typedef {{ import: { default: string }, require: { default: string } }} Entry */

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist/`;
const pkg = /** @type {{ name: string, exports: Record<string, Entry> }} */ (
  JSON.parse(readFileSync(`${root}package.json`, 'utf8'))
);
// The client module isn't in the exports map: only the index imports it.
const files = [
  ...Object.keys(pkg.exports)
    .filter((subpath) => subpath !== './package.json')
    .flatMap((subpath) => {
      const entry = /** @type {Entry} */ (pkg.exports[subpath]);
      return [entry.import.default, entry.require.default];
    }),
  './dist/client.js',
  './dist/client.cjs',
];
const missing = files.filter((file) => !existsSync(`${root}${file}`));

if (missing.length > 0) {
  console.error(`${missing.join(', ')} not built. Run \`npm run test:dist\`.`);
  process.exitCode = 1;
} else {
  boundary();
  console.log("'use client' is on the client module only");

  serverComponents();
  console.log('Server Components render OK');

  // Loaded by package name, so the exports map is what resolves each entry.
  const esm = /** @type {Library} */ (await import(pkg.name));
  smoke(esm, moneyEsm);
  console.log('ESM build OK');

  // MintProvider refuses a Mint from another copy of @bloombug/money, and
  // each build loads its own.
  const cjs = /** @type {Library} */ (require(pkg.name));
  const moneyCjs = /** @type {MoneyLibrary} */ (require('@bloombug/money'));
  smoke(cjs, moneyCjs);
  console.log('require() OK');

  copies(esm, cjs);
}

/**
 * Two copies would mean two contexts, and a hook from one can't see a
 * provider from the other. With require(esm) on, the "module-sync" condition
 * sends require() to the ESM build, so there must be one copy; the rerun with
 * it off checks the CommonJS fallback, which is a second copy.
 * @param {Library} esm
 * @param {Library} cjs
 */
function copies(esm, cjs) {
  if (process.features.require_module) {
    assert.equal(cjs.MintProvider, esm.MintProvider, 'two copies loaded');
    assert.equal(cjs.useMint, esm.useMint, 'two copies loaded');
    console.log('require() and import share one copy');
    execFileSync(
      process.execPath,
      ['--no-experimental-require-module', fileURLToPath(import.meta.url)],
      { stdio: 'inherit' }
    );
    return;
  }
  assert.notEqual(cjs.MintProvider, esm.MintProvider);
  console.log('require() falls back to the CommonJS build');
  assert.throws(() => {
    smoke({ ...cjs, MintProvider: esm.MintProvider }, moneyEsm);
  }, new Error('useMint() must be used inside <MintProvider>'));
  console.log("A provider from the other copy isn't seen");
}

/** The directive layout that Server Components bundlers rely on. */
function boundary() {
  /** @param {string} file */
  function read(file) {
    return readFileSync(`${dist}${file}`, 'utf8');
  }
  /** @param {string} code */
  function prologue(code) {
    return /^(?:\s*(['"])use [a-z]+\1;?)*/.exec(code)?.[0] ?? '';
  }
  const directive = /(['"])use client\1/;

  for (const file of ['client.js', 'client.cjs']) {
    assert.match(prologue(read(file)), directive, `${file} lost 'use client'`);
  }
  for (const file of ['index.js', 'index.cjs']) {
    const code = read(file);
    assert.doesNotMatch(code, directive, `${file} must stay server-safe`);
    assert.doesNotMatch(
      code,
      /createContext|useContext/,
      `${file} inlined client code`
    );
  }
  assert.match(read('index.js'), /from "\.\/client\.js"/);
  assert.match(read('index.cjs'), /require\("\.\/client\.cjs"\)/);

  // Only the four entry files and their maps and types: no shared chunks that
  // could carry client code out from under the directive.
  const extra = readdirSync(dist).filter(
    (file) =>
      !/^(index|client)\.(js|cjs|d\.ts|d\.cts|js\.map|cjs\.map)$/.test(file)
  );
  assert.deepEqual(extra, [], 'unexpected files in dist');
}

/**
 * Renders the build in a separate Node process under the react-server
 * condition, the way a Server Components bundler runs server code.
 */
function serverComponents() {
  const payload = execFileSync(
    process.execPath,
    [
      '--conditions',
      'react-server',
      '--import',
      './test/rsc/register.mjs',
      'test/rsc/render.mjs',
    ],
    {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, NODE_ENV: 'production' },
    }
  );
  // MoneyText ran on the server: its span and text are in the payload.
  assert.match(
    payload,
    /\["\$","span",null,\{"className":"total","ref":"\$undefined","children":"\$\$1,234\.50"\}\]/
  );
  // MintProvider didn't: it's a reference to the client module.
  assert.match(payload, /"file:\/\/[^"]*\/dist\/client\.js#MintProvider"/);

  // The CommonJS build, required with require(esm) off so it isn't swapped
  // for the ESM one: each client export must come through as a reference.
  const exports = execFileSync(
    process.execPath,
    [
      '--conditions',
      'react-server',
      '--no-experimental-require-module',
      'test/rsc/require.cjs',
    ],
    { cwd: root, encoding: 'utf8' }
  );
  assert.equal(
    exports,
    [
      'MintProvider Symbol(react.client.reference)',
      'MoneyText Symbol(react.forward_ref)',
      'useMint Symbol(react.client.reference)',
      'useMoneyFormatter Symbol(react.client.reference)',
      '',
    ].join('\n')
  );
}

/**
 * @param {Library} library
 * @param {MoneyLibrary} money
 */
function smoke(library, { Mint, USD }) {
  const { MintProvider, MoneyText, useMint, useMoneyFormatter } = library;
  const mint = new Mint({ currencies: { USD }, defaultCurrency: USD });
  function Price() {
    const { Money } = useMint();
    const format = useMoneyFormatter();
    return createElement(
      'p',
      null,
      format(Money('1234.5')),
      createElement(MoneyText, { money: Money('5'), id: 'm' })
    );
  }
  const html = renderToString(
    createElement(MintProvider, { mint }, createElement(Price))
  );
  assert.equal(html, '<p>$1,234.50<span id="m">$5.00</span></p>');
}
