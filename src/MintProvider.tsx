import { Mint } from '@bloombug/money';
import { createContext, type ReactNode } from 'react';

/**
 * The Mint from the nearest MintProvider, or null outside one.
 * @internal Not exported from the package.
 */
export const MintContext = createContext<Mint | null>(null);
MintContext.displayName = 'MintContext';

export interface MintProviderProps {
  /** The Mint that useMint() returns and useMoneyFormatter() uses below it. */
  mint: Mint;
  children?: ReactNode;
}

/**
 * Makes a Mint available to useMint() and useMoneyFormatter() below it. The
 * Mint is the context value itself, compared by identity, so passing the same
 * Mint never re-renders consumers. Providers nest; the nearest one wins.
 */
export function MintProvider({ mint, children }: MintProviderProps) {
  // instanceof, so a Mint from a second copy of @bloombug/money fails here
  // rather than later: its Money can't be combined with this copy's Money.
  if (!(mint instanceof Mint)) {
    throw new TypeError(
      '<MintProvider> needs a Mint as its mint prop, from the same copy of ' +
        '@bloombug/money (see npm ls @bloombug/money)'
    );
  }
  return <MintContext.Provider value={mint}>{children}</MintContext.Provider>;
}
