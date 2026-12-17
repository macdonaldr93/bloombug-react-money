import type { Mint } from '@bloombug/money';
import { useContext } from 'react';

import { MintContext } from './MintProvider';

/**
 * The Mint from the nearest MintProvider. Its methods are bound, so
 * `const { Money, fromJSON } = useMint()` is safe. Throws outside a provider.
 */
export function useMint(): Mint {
  const mint = useContext(MintContext);
  if (mint === null) {
    throw new Error('useMint() must be used inside <MintProvider>');
  }
  return mint;
}
