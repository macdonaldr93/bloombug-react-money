# Contributing

Thanks for helping out. Bug reports and pull requests are welcome on
[GitHub](https://github.com/macdonaldr93/bloombug-react-money).

## Setup

You need Node 22.22.2 or later (24.15 or later on Node 24) and the npm that
comes with it: some dev tools need it, and the committed `.npmrc` sets
`engine-strict`, so `npm ci` fails on older versions. The published package
itself runs on Node 22.12 and later.

```sh
npm ci
```

The committed `.npmrc` turns off dependency install scripts and saves exact
versions; nothing in the toolchain needs an install script.

## Checks

```sh
npm test            # vitest, including the code samples in the docs
npm run lint        # eslint, knip and prettier (`npm run format` fixes formatting)
npm run typecheck
npm run build
npm run size        # bundle size limits
npm run test:dist   # build, check dist, then run the tests and type tests on it
npm run test:types  # type tests
```

CI also runs the example against the build (see
[examples/README.md](examples/README.md)). `npm run bench` times rendering; see
[bench/README.md](bench/README.md). Neither is needed for most changes.

Please add a test for any bug fix or new behaviour.

Code samples fenced as `js`, `ts`, `jsx` or `tsx` in the README and `docs/`
run as tests. A line ending in `// => value` or `// throws Name` is checked,
and must run: one inside a component the sample never renders fails. Fence a
sample as `tsx no-run` only when it needs something the tests don't have, like
a framework's router. Other Markdown files, like this one, must have no
runnable samples.

## React versions

The lockfile has React 19. CI also runs the tests against React 18; to do
the same locally:

```sh
npm install --no-save react@18.3.1 react-dom@18.3.1 @types/react@18.3.32 @types/react-dom@18.3.7
npm run typecheck && npm test && npm run test:types
npm ci              # back to the lockfile
```

The versions in the `react` job of `.github/workflows/main.yml` are exact;
update them when you update the lockfile.

## Dependencies

New dependency versions must have been on npm for at least 7 days, including
the ones they pull in. Dependabot waits 7 days, and `min-release-age` in
`.npmrc` makes npm resolve nothing newer. @bloombug/money is the exception:
it's the core library, from the same maintainer, so new releases are used
right away. npm 10, which comes with Node 22,
ignores it, so add or upgrade dependencies with npm 11 (Node 24).

## Commits

Use one-line [conventional commits](https://www.conventionalcommits.org/),
e.g. `fix(MoneyText): pass the ref to the span`.
