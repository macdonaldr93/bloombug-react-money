// react-server-dom-webpack ships no types; this is the part render.mjs uses.
declare module 'react-server-dom-webpack/server' {
  import type { ReactNode } from 'react';

  export function renderToPipeableStream(
    model: ReactNode,
    webpackMap: unknown,
    options?: { onError?: (error: unknown) => void }
  ): { pipe<T extends NodeJS.WritableStream>(destination: T): T };
}
