import type { Mint, MoneyV2 } from '@bloombug/money';
import { act } from '@testing-library/react';
import { StrictMode, type ReactElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';

import {
  MintProvider,
  MoneyText,
  useMint,
  useMoneyFormatter,
} from '../src/index';
import { createMint, quietErrors } from './helpers';

const lines: MoneyV2[] = [
  { amount: '19.99', currencyCode: 'USD' },
  { amount: '5', currencyCode: 'USD' },
];

function Cart({ items }: { items: MoneyV2[] }) {
  const { fromJSON, sum } = useMint();
  const price = useMoneyFormatter();
  const money = items.map(fromJSON);
  return (
    <ul>
      {money.map((m, i) => (
        <li key={i}>{price(m)}</li>
      ))}
      <li>
        <MoneyText money={sum(money)} className="total" />
      </li>
    </ul>
  );
}

function app(mint: Mint) {
  return (
    <StrictMode>
      <MintProvider mint={mint}>
        <Cart items={lines} />
      </MintProvider>
    </StrictMode>
  );
}

/** Server HTML hydrated in the browser; returns every hydration error React reported. */
async function hydrate(server: ReactElement, client: ReactElement) {
  const container = document.createElement('div');
  container.innerHTML = renderToString(server);
  document.body.append(container);
  const errors: unknown[] = [];
  const consoleError = quietErrors();
  await act(async () => {
    hydrateRoot(container, client, {
      onRecoverableError: (error) => errors.push(error),
    });
    await Promise.resolve();
  });
  errors.push(...consoleError.mock.calls);
  consoleError.mockRestore();
  return { container, errors };
}

describe('server rendering', () => {
  it('renders MoneyText without a provider', () => {
    const money = createMint().Money('1234.5', 'CAD');

    expect(renderToString(<MoneyText money={money} id="t" />)).toBe(
      `<span id="t">${money.format()}</span>`
    );
  });

  it('renders the provider and hooks', () => {
    const html = renderToString(app(createMint()));

    expect(html).toBe(
      '<ul><li>US$19.99</li><li>US$5.00</li><li><span class="total">US$24.99</span></li></ul>'
    );
  });

  it('throws from useMint() outside a provider', () => {
    expect(() => renderToString(<Cart items={lines} />)).toThrow(
      'useMint() must be used inside <MintProvider>'
    );
  });
});

describe('hydration', () => {
  it('hydrates without mismatches when both sides use the same Mint settings', async () => {
    const { container, errors } = await hydrate(
      app(createMint()),
      app(createMint())
    );

    expect(errors).toEqual([]);
    expect(container.textContent).toBe('US$19.99US$5.00US$24.99');
  });

  it('reports a mismatch when the browser uses another locale', async () => {
    const { errors } = await hydrate(
      app(createMint('en-CA')),
      app(createMint('fr-CA'))
    );

    expect(errors.length).toBeGreaterThan(0);
  });
});
