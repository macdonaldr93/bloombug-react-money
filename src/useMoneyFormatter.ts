import type { CurrencyFormatOptions, Money } from '@bloombug/money';

import { useMint } from './useMint';

/**
 * A function that formats Money like `money.format(locales, options)`, from
 * the nearest MintProvider's `mint.formatter()`. Use it for lists and tables.
 * Leave `locales` out to use the Mint's defaultLocale. A bad locale tag throws
 * RangeError during render.
 */
export function useMoneyFormatter(
  locales?: string | string[],
  options?: CurrencyFormatOptions
): (money: Money) => string {
  return useMint().formatter(locales, options);
}
