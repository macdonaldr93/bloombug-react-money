import type { CurrencyFormatOptions, Mint, Money } from '@bloombug/money';

type Formatter = (money: Money) => string;

/** Most formatters kept per Mint; past it, the least recently used goes. */
const MAX_PER_MINT = 100;

const cache = new WeakMap<Mint, Map<string, Formatter>>();

/**
 * mint.formatter(locales, options), shared by every caller with the same Mint,
 * locales and option values. formatter() builds an Intl.NumberFormat to check
 * its arguments, so making one per render is slow. Keyed by value, so a new
 * options object with the same options still hits. Arguments formatter()
 * rejects throw every time: nothing is stored for them.
 */
export function formatterFor(
  mint: Mint,
  locales: string | string[] | undefined,
  options: CurrencyFormatOptions | undefined
): Formatter {
  const key = keyFor(locales, options);
  if (key === undefined) return mint.formatter(locales, options);
  let formatters = cache.get(mint);
  if (formatters === undefined) {
    formatters = new Map();
    cache.set(mint, formatters);
  }
  let format = formatters.get(key);
  if (format === undefined) {
    format = mint.formatter(locales, options);
    if (formatters.size >= MAX_PER_MINT) {
      // A Map keeps insertion order and hits are re-inserted below, so the
      // first key is the least recently used.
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

/**
 * The cache key, or undefined when a locale or option can't be keyed by
 * value: JSON turns an Intl.Locale into {}, so two would share one. Those
 * calls go uncached.
 */
function keyFor(
  locales: string | string[] | undefined,
  options: CurrencyFormatOptions | undefined
): string | undefined {
  const keyable = Array.isArray(locales)
    ? locales.every(isKeyable)
    : isKeyable(locales);
  if (!keyable) return undefined;
  for (const value of Object.values<unknown>(options ?? {})) {
    if (!isKeyable(value)) return undefined;
  }
  return JSON.stringify([locales, options]);
}

/** What JSON keeps apart: strings, numbers, booleans and absent values. */
function isKeyable(value: unknown): boolean {
  const type = typeof value;
  return (
    type === 'string' ||
    type === 'number' ||
    type === 'boolean' ||
    type === 'undefined'
  );
}
