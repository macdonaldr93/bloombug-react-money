// Turns modules that start with 'use client' into client references, the way
// a Server Components bundler does. Hooks registered later run first, so the
// text-source hook sits underneath react-server-dom-webpack's loader.
import { register } from 'node:module';

register('./text-source.mjs', import.meta.url);
register('react-server-dom-webpack/node-loader', import.meta.url);
