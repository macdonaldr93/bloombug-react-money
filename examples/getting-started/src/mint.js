import { CAD, Mint, USD } from '@bloombug/money';

// One Mint, with the same locale on the server and in the browser, so both
// format the same way. In an app with many locales, choose it on the server.
export const mint = new Mint({
  currencies: { CAD, USD },
  defaultCurrency: CAD,
  defaultLocale: 'en-CA',
});
