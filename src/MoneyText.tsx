import {
  type CurrencyFormatOptions,
  isMoney,
  type Money,
} from '@bloombug/money';
import {
  type ComponentPropsWithoutRef,
  type ForwardedRef,
  forwardRef,
} from 'react';

export interface MoneyTextProps extends Omit<
  ComponentPropsWithoutRef<'span'>,
  'children'
> {
  /** The Money to show. Formatted with its own Mint's defaults. */
  money: Money;
  /** Locale tags for format(). Leave out to use the Mint's defaultLocale. */
  locales?: string | string[] | undefined;
  /** Intl.NumberFormat options for money, as for money.format(). */
  options?: CurrencyFormatOptions | undefined;
}

// Declared on its own so its name stays MoneyText in the build, which React
// shows in server logs and DevTools; inside forwardRef() esbuild renames it.
function MoneyText(
  { money, locales, options, ...props }: MoneyTextProps,
  ref: ForwardedRef<HTMLSpanElement>
) {
  // Checked as unknown: JavaScript callers can pass anything here.
  const value: unknown = money;
  if (!isMoney(value)) {
    throw new TypeError(
      '<MoneyText> needs Money as its money prop, from a Mint of the same ' +
        'copy of @bloombug/money (see npm ls @bloombug/money)'
    );
  }
  return (
    <span {...props} ref={ref}>
      {money.format(locales, options)}
    </span>
  );
}

/**
 * Money as locale-formatted text in a <span>, which gets every other prop.
 * Needs no MintProvider, so it also works in Server Components.
 */
const ForwardedMoneyText = forwardRef(MoneyText);
ForwardedMoneyText.displayName = 'MoneyText';

export { ForwardedMoneyText as MoneyText };
