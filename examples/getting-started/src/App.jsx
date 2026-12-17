import { MintProvider } from '@bloombug/react-money';
import { Cart } from './Cart.jsx';
import { mint } from './mint.js';

export function App() {
  return (
    <MintProvider mint={mint}>
      <Cart />
    </MintProvider>
  );
}
