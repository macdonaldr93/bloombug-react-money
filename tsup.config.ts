import { defineConfig, type Options } from 'tsup';

type Format = 'esm' | 'cjs';

const extension = { esm: 'js', cjs: 'cjs' } as const;

// No `treeshake`: it runs Rollup after esbuild, which strips the 'use client'
// directive. esbuild already drops unused code when it bundles. One config
// per format, so the index knows which client file to import.
function shared(format: Format): Options {
  return {
    format: [format],
    dts: true,
    sourcemap: true,
    target: 'es2022',
    external: ['react', 'react/jsx-runtime', '@bloombug/money'],
  };
}

function builds(format: Format): Options[] {
  return [
    {
      ...shared(format),
      // esbuild keeps an entry point's directives, so 'use client' stays at
      // the top of this file.
      entry: { client: 'src/client.ts' },
    },
    {
      ...shared(format),
      entry: { index: 'src/index.ts' },
      esbuildPlugins: [
        {
          // Leaves the client module as its own file, so its directive marks
          // the boundary for bundlers that support Server Components.
          name: 'external-client',
          setup(build) {
            build.onResolve({ filter: /^\.\/client$/ }, () => ({
              path: `./client.${extension[format]}`,
              external: true,
            }));
          },
        },
      ],
    },
  ];
}

export default defineConfig([...builds('esm'), ...builds('cjs')]);
