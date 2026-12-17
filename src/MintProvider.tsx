import { Mint } from '@bloombug/money';
import { createContext, type ReactNode } from 'react';

/**
 * The Mint from the nearest MintProvider, or null outside one.
 * @internal Not exported from the package.
 */
export const MintContext = createContext<Mint | null>(null);
MintContext.displayName = 'MintContext';

export interface MintProviderProps {
  /** The Mint that useMint() and useMoneyFormatter() return below this provider. */
  mint: Mint;
  children?: ReactNode;
}

/**
 * Makes a Mint available to useMint() and useMoneyFormatter() below it. The
 * Mint is the context value itself: it's frozen, so passing the same Mint
 * never re-renders consumers. Providers nest; the nearest one wins.
 */
export function MintProvider({ mint, children }: MintProviderProps) {
  // Checked as unknown: JavaScript callers can pass anything here.
  const value: unknown = mint;
  if (!(value instanceof Mint)) {
    throw new TypeError(
      '<MintProvider> needs a Mint from @bloombug/money as its mint prop'
    );
  }
  return <MintContext.Provider value={mint}>{children}</MintContext.Provider>;
}
