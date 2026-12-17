import type { CurrencyFormatOptions, Money } from '@bloombug/money';

import { useMint } from './useMint';

/**
 * A function that formats Money like `money.format(locales, options)`, but
 * with the nearest MintProvider's Mint: its `mint.formatter()`, which returns
 * the same function for equal locales and option values, so it's stable from
 * render to render. Leave `locales` out to use the Mint's defaultLocale. A
 * bad locale tag throws RangeError during render.
 */
export function useMoneyFormatter(
  locales?: string | string[],
  options?: CurrencyFormatOptions
): (money: Money) => string {
  return useMint().formatter(locales, options);
}
