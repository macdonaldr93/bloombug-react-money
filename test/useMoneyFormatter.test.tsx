import type { CurrencyFormatOptions, Money } from '@bloombug/money';

import { MintProvider } from '../src/MintProvider';
import { useMoneyFormatter } from '../src/useMoneyFormatter';
import { createMint, quietErrors, renderStrict } from './helpers';

const mint = createMint();

function Price({
  money,
  locales,
  options,
}: {
  money: Money;
  locales?: string;
  options?: CurrencyFormatOptions;
}) {
  const format = useMoneyFormatter(locales, options);
  return format(money);
}

function text(money: Money, locales?: string, options?: CurrencyFormatOptions) {
  const { container } = renderStrict(
    <MintProvider mint={mint}>
      <Price money={money} locales={locales} options={options} />
    </MintProvider>
  );
  return container.textContent;
}

describe('useMoneyFormatter()', () => {
  it("uses the Mint's default locale", () => {
    const money = mint.Money('1234.5', 'CAD');

    expect(text(money)).toBe('$1,234.50');
    expect(text(money)).toBe(money.format());
  });

  it('takes locales and options like money.format()', () => {
    const money = mint.Money('1234.5', 'CAD');
    const options = { currencyDisplay: 'code' } as const;

    expect(text(money, 'fr-FR')).toBe(money.format('fr-FR'));
    expect(text(money, undefined, options)).toBe(
      money.format(undefined, options)
    );
  });

  it("formats Money from another Mint with the provider's defaults", () => {
    const money = createMint('fr-FR').Money('5');

    expect(text(money)).toBe('US$5.00');
  });

  it('throws a RangeError for an invalid locale', () => {
    quietErrors();

    expect(() => text(mint.Money('1'), 'x y')).toThrow(RangeError);
  });
});
