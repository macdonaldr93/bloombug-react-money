import type { CurrencyFormatOptions, Money } from '@bloombug/money';

import { MintProvider, useMoneyFormatter } from '../src/index';
import { createMint, quietErrors, renderStrict } from './helpers';

const mint = createMint();

function Price({
  money,
  locales,
  options,
}: {
  money: Money;
  locales?: string | undefined;
  options?: CurrencyFormatOptions | undefined;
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

  describe('sharing formatters', () => {
    function collect(ui: (record: (f: unknown) => null) => React.ReactNode) {
      const seen: unknown[] = [];
      renderStrict(
        <MintProvider mint={mint}>
          {ui((f) => {
            seen.push(f);
            return null;
          })}
        </MintProvider>
      );
      return seen;
    }

    function Hook({
      locales,
      options,
      record,
    }: {
      locales?: string;
      options?: CurrencyFormatOptions;
      record: (f: unknown) => null;
    }) {
      return record(useMoneyFormatter(locales, options));
    }

    it('gives every component the same formatter for the same settings', () => {
      const seen = collect((record) => (
        <>
          <Hook record={record} options={{ currencyDisplay: 'code' }} />
          <Hook record={record} options={{ currencyDisplay: 'code' }} />
        </>
      ));

      expect(new Set(seen).size).toBe(1);
    });

    it('gives a different formatter for different settings', () => {
      const seen = collect((record) => (
        <>
          <Hook record={record} />
          <Hook record={record} locales="fr-FR" />
          <Hook record={record} options={{ currencyDisplay: 'code' }} />
        </>
      ));

      expect(new Set(seen).size).toBe(3);
    });

    it('keeps formatters apart for each Mint', () => {
      const other = createMint();
      let fromOther: unknown;
      const seen = collect((record) => (
        <>
          <Hook record={record} />
          <MintProvider mint={other}>
            <Hook
              record={(f) => {
                fromOther = f;
                return null;
              }}
            />
          </MintProvider>
        </>
      ));

      expect(fromOther).not.toBe(seen[0]);
    });

    it('sees an options object changed between renders', () => {
      const options: CurrencyFormatOptions = { currencyDisplay: 'code' };
      const money = mint.Money('5');

      expect(text(money, undefined, options)).toBe(
        money.format(undefined, options)
      );
      options.currencyDisplay = 'name';
      expect(text(money, undefined, options)).toBe(
        money.format(undefined, options)
      );
    });

    it('throws for an invalid locale every time', () => {
      quietErrors();

      expect(() => text(mint.Money('1'), 'x y')).toThrow(RangeError);
      expect(() => text(mint.Money('1'), 'x y')).toThrow(RangeError);
    });
  });
});
