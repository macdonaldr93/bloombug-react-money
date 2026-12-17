import type { CurrencyFormatOptions } from '@bloombug/money';

import { formatterFor } from '../src/formatterFor';
import { createMint } from './helpers';

/** 100 distinct, valid option sets. */
const optionSets: CurrencyFormatOptions[] = Array.from(
  { length: 100 },
  (_, i) => ({
    maximumFractionDigits: i % 20,
    minimumIntegerDigits: 1 + Math.floor(i / 20),
  })
);

describe('formatterFor()', () => {
  it('keeps the formatters used most recently, up to 100 per Mint', () => {
    const mint = createMint();
    const get = (options?: CurrencyFormatOptions) =>
      formatterFor(mint, undefined, options);

    const hot = get();
    const cold = get(optionSets[0]);
    for (const options of optionSets.slice(1, 50)) get(options);
    expect(get()).toBe(hot); // used again, so now the most recent
    // 50 more fill the cache to 100 and then displace one: the least recently
    // used, which is `cold`, not `hot`.
    for (const options of optionSets.slice(50)) get(options);
    get({ currencyDisplay: 'code' });

    expect(get()).toBe(hot);
    expect(get(optionSets[0])).not.toBe(cold);
  });

  it('treats an undefined option as absent, as Intl does', () => {
    const mint = createMint();

    expect(formatterFor(mint, undefined, { currencyDisplay: undefined })).toBe(
      formatterFor(mint, undefined, {})
    );
  });

  it("doesn't share formatters for locales it can't key by value", () => {
    const mint = createMint();
    const money = mint.Money('1234.5', 'CAD');
    // Types forbid Intl.Locale, but JavaScript callers can pass it, and
    // format() accepts it. JSON turns every one into {}.
    const locale = (tag: string) => new Intl.Locale(tag) as unknown as string;

    expect(formatterFor(mint, locale('fr-CA'), undefined)(money)).toMatch(
      /234,50/
    );
    expect(formatterFor(mint, locale('en-CA'), undefined)(money)).toBe(
      '$1,234.50'
    );
    expect(formatterFor(mint, [locale('en-CA')], undefined)).not.toBe(
      formatterFor(mint, [locale('en-CA')], undefined)
    );
  });

  it("doesn't share formatters for options it can't key by value", () => {
    const mint = createMint();
    // Intl reads an option with toString(), which JSON can't see.
    const code = { toString: () => 'code' } as unknown as 'code';
    const options = { currencyDisplay: code };

    expect(formatterFor(mint, undefined, options)).not.toBe(
      formatterFor(mint, undefined, options)
    );
  });

  it('shares formatters for a list of locale tags', () => {
    const mint = createMint();

    expect(formatterFor(mint, ['fr-CA', 'en-CA'], undefined)).toBe(
      formatterFor(mint, ['fr-CA', 'en-CA'], undefined)
    );
  });
});
