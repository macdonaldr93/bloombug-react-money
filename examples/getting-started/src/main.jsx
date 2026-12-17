import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App.jsx';

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// `npm run build` renders the cart into index.html, so hydrate it; under
// `npm run dev` the page is empty, so render from scratch.
if (root.hasChildNodes()) {
  hydrateRoot(root, app, {
    onRecoverableError: (error) => console.error('Hydration failed', error),
  });
} else {
  createRoot(root).render(app);
}
