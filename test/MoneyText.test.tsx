import type { Money } from '@bloombug/money';
import { createRef } from 'react';

import { MoneyText } from '../src/index';
import { createMint, quietErrors, renderStrict } from './helpers';

const mint = createMint();

function span(ui: React.ReactElement): HTMLSpanElement {
  const { container } = renderStrict(ui);
  const element = container.firstElementChild;
  if (!(element instanceof HTMLSpanElement)) throw new Error('no <span>');
  return element;
}

describe('<MoneyText>', () => {
  it('renders money.format() in a span, with no provider', () => {
    const money = mint.Money('1234.5', 'CAD');

    expect(span(<MoneyText money={money} />).outerHTML).toBe(
      `<span>${money.format()}</span>`
    );
  });

  it('passes locales and options to format()', () => {
    const money = mint.Money('1234.5', 'CAD');
    const options = { currencyDisplay: 'code' } as const;

    expect(
      span(<MoneyText money={money} locales="fr-FR" options={options} />)
        .textContent
    ).toBe(money.format('fr-FR', options));
  });

  it("uses the money's own Mint for the default locale", () => {
    const money = createMint('fr-FR').Money('1234.5', 'CAD');

    expect(span(<MoneyText money={money} />).textContent).toBe(
      money.format('fr-FR')
    );
  });

  it('passes other props to the span', () => {
    const element = span(
      <MoneyText
        money={mint.Money('5')}
        id="total"
        className="price"
        title="Total"
        aria-describedby="note"
        data-testid="total"
        style={{ fontWeight: 700 }}
      />
    );

    expect(element.id).toBe('total');
    expect(element.className).toBe('price');
    expect(element.title).toBe('Total');
    expect(element.getAttribute('aria-describedby')).toBe('note');
    expect(element.dataset.testid).toBe('total');
    expect(element.style.fontWeight).toBe('700');
  });

  it('forwards a ref to the span', () => {
    const ref = createRef<HTMLSpanElement>();
    const element = span(<MoneyText money={mint.Money('5')} ref={ref} />);

    expect(ref.current).toBe(element);
  });

  it('throws a TypeError for anything but Money', () => {
    quietErrors();
    const json = { amount: '1.00', currencyCode: 'USD' } as unknown as Money;

    expect(() => renderStrict(<MoneyText money={json} />)).toThrow(
      new TypeError(
        '<MoneyText> needs Money as its money prop, from a Mint of the same ' +
          'copy of @bloombug/money (see npm ls @bloombug/money)'
      )
    );
  });

  it('has a display name for React DevTools', () => {
    expect(MoneyText.displayName).toBe('MoneyText');
  });
});
