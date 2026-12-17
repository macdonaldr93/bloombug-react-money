import { CAD, Mint, USD } from '@bloombug/money';
import { render, type RenderOptions } from '@testing-library/react';
import { StrictMode, type ReactElement } from 'react';

/** Renders in StrictMode, as apps should, so double renders show up in tests. */
export function renderStrict(ui: ReactElement, options?: RenderOptions) {
  return render(ui, { wrapper: StrictMode, ...options });
}

/** A Mint for tests: CAD and USD, USD by default, Canadian English. */
export function createMint(defaultLocale = 'en-CA'): Mint {
  return new Mint({
    currencies: { CAD, USD },
    defaultCurrency: USD,
    defaultLocale,
  });
}

/** Silences the console.error React logs for an error a test expects. */
export function quietErrors() {
  return vi.spyOn(console, 'error').mockImplementation(() => undefined);
}
