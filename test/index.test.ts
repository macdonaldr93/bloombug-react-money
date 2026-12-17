import * as library from '../src/index';

describe('the package', () => {
  it('exports the provider, the hooks and MoneyText, and nothing else', () => {
    expect(Object.keys(library).sort()).toEqual([
      'MintProvider',
      'MoneyText',
      'useMint',
      'useMoneyFormatter',
    ]);
  });
});
