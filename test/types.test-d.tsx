import type { CurrencyFormatOptions, Mint, Money } from '@bloombug/money';
import { createRef, type ComponentProps } from 'react';

import {
  MintProvider,
  MoneyText,
  useMint,
  useMoneyFormatter,
  type MintProviderProps,
  type MoneyTextProps,
} from '@bloombug/react-money';

declare const money: Money;
declare const mint: Mint;
declare const maybeLocale: string | undefined;
declare const maybeOptions: CurrencyFormatOptions | undefined;

describe('public types', () => {
  it('MoneyText needs Money and takes span props and a span ref', () => {
    expectTypeOf<MoneyTextProps['money']>().toEqualTypeOf<Money>();
    expectTypeOf<MoneyTextProps['options']>().toEqualTypeOf<
      CurrencyFormatOptions | undefined
    >();
    expectTypeOf<ComponentProps<typeof MoneyText>>().toHaveProperty('ref');

    <MoneyText
      money={money}
      locales={['fr-CA', 'en-CA']}
      options={{ currencyDisplay: 'code' }}
      id="total"
      aria-label="Total"
      ref={createRef<HTMLSpanElement>()}
    />;

    // Users with exactOptionalPropertyTypes on still pass values that may be
    // undefined.
    <MoneyText money={money} locales={maybeLocale} options={maybeOptions} />;

    // @ts-expect-error money is required
    <MoneyText />;
    // @ts-expect-error money must be Money, not an amount
    <MoneyText money={100} />;
    // @ts-expect-error MoneyText renders its own text
    <MoneyText money={money}>$1.00</MoneyText>;
    // @ts-expect-error v4's amount prop is gone
    <MoneyText money={money} amount={100} />;
  });

  it('MintProvider needs a Mint', () => {
    expectTypeOf<MintProviderProps['mint']>().toEqualTypeOf<Mint>();

    <MintProvider mint={mint}>text {['a', 'b']}</MintProvider>;

    // @ts-expect-error mint is required
    <MintProvider>x</MintProvider>;
  });

  it('the hooks return the Mint and a formatter', () => {
    expectTypeOf(useMint).returns.toEqualTypeOf<Mint>();
    expectTypeOf(useMoneyFormatter).returns.toEqualTypeOf<
      (money: Money) => string
    >();
    expectTypeOf(useMoneyFormatter)
      .parameter(0)
      .toEqualTypeOf<string | string[] | undefined>();
  });

  it('exports nothing removed in v5', () => {
    type Library = typeof import('@bloombug/react-money');

    expectTypeOf<Library>().not.toHaveProperty('useMoney');
    expectTypeOf<Library>().not.toHaveProperty('useExchange');
    expectTypeOf<Library>().not.toHaveProperty('MintContext');
    // @bloombug/money is a peer dependency, no longer re-exported.
    expectTypeOf<Library>().not.toHaveProperty('Mint');
  });
});
