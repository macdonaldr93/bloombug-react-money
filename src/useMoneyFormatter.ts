import type { CurrencyFormatOptions, Money } from '@bloombug/money';

import { formatterFor } from './formatterFor';
import { useMint } from './useMint';

/**
 * A function that formats Money like `money.format(locales, options)`, but
 * with the nearest MintProvider's Mint: its `mint.formatter()`. Components
 * under that Mint asking for the same locales and options share one
 * formatter, which stays the same from render to render while it's among the
 * Mint's 100 most recently used. Leave `locales` out to use the Mint's
 * defaultLocale. A bad locale tag throws RangeError during render.
 */
export function useMoneyFormatter(
  locales?: string | string[],
  options?: CurrencyFormatOptions
): (money: Money) => string {
  return formatterFor(useMint(), locales, options);
}
