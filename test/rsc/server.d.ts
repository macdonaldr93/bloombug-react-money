// react-server-dom-webpack ships no types; these are the parts render.mjs
// and require.cjs use.
declare module 'react-server-dom-webpack/server' {
  import type { ReactNode } from 'react';

  export function renderToPipeableStream(
    model: ReactNode,
    webpackMap: unknown,
    options?: { onError?: (error: unknown) => void }
  ): { pipe<T extends NodeJS.WritableStream>(destination: T): T };
}

declare module 'react-server-dom-webpack/node-register' {
  function register(): void;
  export = register;
}
