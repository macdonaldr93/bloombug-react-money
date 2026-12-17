import { MoneyText, useMint, useMoneyFormatter } from '@bloombug/react-money';

// Cart lines as an API sends them: Shopify's MoneyV2 shape.
const lines = [
  { title: 'Maple syrup', price: { amount: '12.99', currencyCode: 'CAD' } },
  { title: 'Tea towel', price: { amount: '8.50', currencyCode: 'CAD' } },
  { title: 'Toque', price: { amount: '24', currencyCode: 'CAD' } },
];

export function Cart() {
  const { fromJSON, sum } = useMint();
  const price = useMoneyFormatter();
  const prices = lines.map((line) => fromJSON(line.price));
  const subtotal = sum(prices);
  const tax = subtotal.multiply('0.13').round();

  return (
    <table>
      <tbody>
        {lines.map((line, i) => (
          <tr key={line.title}>
            <td>{line.title}</td>
            <td>{price(prices[i])}</td>
          </tr>
        ))}
        <tr>
          <td>HST</td>
          <td>
            <MoneyText money={tax} />
          </td>
        </tr>
        <tr>
          <th>Total</th>
          <th>
            <MoneyText money={subtotal.add(tax)} className="total" />
          </th>
        </tr>
      </tbody>
    </table>
  );
}
