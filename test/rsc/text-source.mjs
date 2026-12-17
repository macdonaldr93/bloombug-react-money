// Adapts Node's module loading to react-server-dom-webpack's loader, which
// this hook sits underneath. Node loads ES module source as bytes, where that
// loader expects a string. It also loads a module's source map from the bare
// relative name in its sourceMappingURL comment, which Node rejects, so the
// comment is dropped: source maps don't matter here.
/** @type {import('node:module').LoadHook} */
export async function load(url, context, nextLoad) {
  const result = await nextLoad(url, context);
  if (result.format !== 'module') return result;
  const source =
    typeof result.source === 'string'
      ? result.source
      : new TextDecoder().decode(result.source);
  return {
    ...result,
    source: source.replace(/^\/\/# sourceMappingURL=.*$/gm, ''),
  };
}
