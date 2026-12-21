import type { Mint } from '@bloombug/money';
import { memo } from 'react';
import { MintProvider, useMint } from '../src/index';
// Internal, so from src even under --mode dist: only its name is checked.
import { MintContext } from '../src/MintProvider';
import { createMint, quietErrors, renderStrict } from './helpers';

function Seen({ onMint }: { onMint: (mint: Mint) => void }) {
  onMint(useMint());
  return null;
}

describe('<MintProvider>', () => {
  it('provides the Mint itself', () => {
    const mint = createMint();
    const seen: Mint[] = [];

    renderStrict(
      <MintProvider mint={mint}>
        <Seen onMint={(m) => seen.push(m)} />
      </MintProvider>
    );

    expect(seen.length).toBeGreaterThan(0);
    for (const m of seen) expect(m).toBe(mint);
  });

  it("doesn't re-render consumers when its parent re-renders", () => {
    const mint = createMint();
    let renders = 0;
    function Locale() {
      renders++;
      return useMint().defaultLocale;
    }
    const Consumer = memo(Locale);
    function tree(label: string) {
      return (
        <MintProvider mint={mint}>
          {label}
          <Consumer />
        </MintProvider>
      );
    }

    const { container, rerender } = renderStrict(tree('first:'));
    const before = renders;
    rerender(tree('second:'));

    expect(container.textContent).toBe('second:en-CA');
    expect(renders).toBe(before);
  });

  it('gives the nearest Mint when nested', () => {
    const outer = createMint();
    const inner = createMint('fr-CA');
    let seen: Mint | undefined;

    renderStrict(
      <MintProvider mint={outer}>
        <MintProvider mint={inner}>
          <Seen onMint={(m) => (seen = m)} />
        </MintProvider>
      </MintProvider>
    );

    expect(seen).toBe(inner);
  });

  it('renders any children', () => {
    const { container } = renderStrict(
      <MintProvider mint={createMint()}>
        text
        {['a', 'b']}
        <b>bold</b>
      </MintProvider>
    );

    expect(container.innerHTML).toBe('textab<b>bold</b>');
    renderStrict(<MintProvider mint={createMint()} />);
  });

  it('rejects a Mint from another copy of @bloombug/money', () => {
    quietErrors();
    // npm link, workspaces and pnpm can load two copies. That copy's Mint has
    // the same methods but isn't an instance of this copy's class.
    // eslint-disable-next-line @typescript-eslint/no-misused-spread, @typescript-eslint/no-unsafe-class-instance-assignment -- a stand-in for that copy's Mint
    const other = { ...createMint() } as Mint;

    expect(() =>
      renderStrict(<MintProvider mint={other}>x</MintProvider>)
    ).toThrow('from the same copy of @bloombug/money');
  });

  it('throws a TypeError for anything but a Mint', () => {
    quietErrors();

    for (const value of [{}, null, 'USD']) {
      expect(() =>
        renderStrict(
          <MintProvider mint={value as unknown as Mint}>x</MintProvider>
        )
      ).toThrow(TypeError);
    }
  });

  it('names the context for React DevTools', () => {
    expect(MintContext.displayName).toBe('MintContext');
  });
});

describe('useMint()', () => {
  it('throws outside a MintProvider', () => {
    quietErrors();

    expect(() => renderStrict(<Seen onMint={() => undefined} />)).toThrow(
      'useMint() must be used inside <MintProvider>'
    );
  });
});
