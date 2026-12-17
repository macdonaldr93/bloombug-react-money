import type { Mint } from '@bloombug/money';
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
  if (!isMint(mint)) {
    throw new TypeError(
      '<MintProvider> needs a Mint from @bloombug/money as its mint prop'
    );
  }
  return <MintContext.Provider value={mint}>{children}</MintContext.Provider>;
}

/**
 * True for an object with a Mint's methods. Not instanceof: npm link,
 * workspaces and pnpm can load a second copy of @bloombug/money, whose Mints
 * work here but aren't instances of this copy's class.
 */
function isMint(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false;
  const { Money, formatter } = value as Partial<Mint>;
  return typeof Money === 'function' && typeof formatter === 'function';
}
