import type { CurrencyFormatOptions, Money } from '@bloombug/money';

import { formatterFor } from './formatterFor';
import { useMint } from './useMint';

/**
 * A function that formats Money like `money.format(locales, options)`, from
 * the nearest MintProvider's `mint.formatter()`. Components that ask for the
 * same locales and options share one formatter, so calling it in every row of
 * a list is cheap, and it's the same function from one render to the next.
 * Leave `locales` out to use the Mint's defaultLocale. A bad locale tag throws
 * RangeError during render.
 */
export function useMoneyFormatter(
  locales?: string | string[],
  options?: CurrencyFormatOptions
): (money: Money) => string {
  return formatterFor(useMint(), locales, options);
}
