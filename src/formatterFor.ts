import type { CurrencyFormatOptions, Mint, Money } from '@bloombug/money';

type Formatter = (money: Money) => string;

/** Most formatters kept per Mint; past it, the least recently used goes. */
const MAX_PER_MINT = 100;

const cache = new WeakMap<Mint, Map<string, Formatter>>();

/**
 * mint.formatter(locales, options), shared by every caller with the same Mint
 * and the same locales and option values. formatter() builds an
 * Intl.NumberFormat to check its arguments, so making one per render is slow.
 * Keyed by value, so a new options object with the same options still hits,
 * and a changed one misses. Arguments formatter() rejects throw every time:
 * nothing is stored for them. Held weakly, so a Mint's formatters go with it.
 * A Map keeps insertion order, so re-inserting on a hit makes its first key
 * the least recently used.
 */
export function formatterFor(
  mint: Mint,
  locales: string | string[] | undefined,
  options: CurrencyFormatOptions | undefined
): Formatter {
  // Intl reads only strings, numbers and booleans from these, all of which
  // JSON keeps apart; undefined options are dropped, as Intl ignores them.
  const key = JSON.stringify([locales ?? null, options ?? null]);
  let formatters = cache.get(mint);
  if (formatters === undefined) {
    formatters = new Map();
    cache.set(mint, formatters);
  }
  let format = formatters.get(key);
  if (format === undefined) {
    format = mint.formatter(locales, options);
    if (formatters.size >= MAX_PER_MINT) {
      // Only the first key: the least recently used.
      for (const oldest of formatters.keys()) {
        formatters.delete(oldest);
        break;
      }
    }
  } else {
    formatters.delete(key);
  }
  formatters.set(key, format);
  return format;
}
