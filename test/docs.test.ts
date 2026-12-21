import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Runs every ```js, ```ts, ```jsx and ```tsx block in the docs against the
// source. Inside a block, a line ending in `// => value` asserts the
// expression equals value, and `// throws Name` asserts it throws an error
// with that name. Every such line must run, so an assertion inside a
// component that never renders fails the test.
//
// A block fenced as ```tsx no-run (or another language with no-run) is
// skipped. Use it only for code that needs something the tests don't have,
// like a framework's router.

const root = resolve(__dirname, '..');
const entry = pathToFileURL(join(root, 'src/index.ts')).href;
const files = ['README.md', 'docs/README.md', 'docs/MIGRATING-v5.md'];
/** Docs with no samples, checked so one added later doesn't go unrun. */
const PROSE = [
  'CHANGELOG.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'bench/README.md',
  'examples/README.md',
];

const BLOCK = /^```(jsx?|tsx?)( no-run)?\n([\s\S]*?)^```$/gm;
const RESULT = /^(\s*)(.+?);?\s*\/\/ => (.+)$/;
const THROWS = /^(\s*)(.+?);?\s*\/\/ throws (\w+)$/;

interface Sample {
  file: string;
  line: number;
  code: string;
}

/** The lines of the assertions that ran, filled in by the samples' helpers. */
const ran = new Set<number>();
(globalThis as { __docsRan?: Set<number> }).__docsRan = ran;

function blocks(file: string): RegExpExecArray[] {
  return [...readFileSync(join(root, file), 'utf8').matchAll(BLOCK)];
}

function samples(file: string): Sample[] {
  return blocks(file)
    .filter((match) => match[2] !== ' no-run')
    .map((match) => ({
      file,
      line: match.input.slice(0, match.index).split('\n').length,
      code: match[3],
    }));
}

/**
 * Turns the sample into a module that imports the source and checks its
 * comments, and returns the line of each check, which must run.
 */
function compile({ code, line: fence }: Sample) {
  const checks: number[] = [];
  const body = code
    .replaceAll(`'@bloombug/react-money'`, `'${entry}'`)
    .split('\n')
    .map((text, index) => {
      const line = fence + 1 + index;
      const throws = THROWS.exec(text);
      const result = RESULT.exec(text);
      if (throws) {
        checks.push(line);
        const [, indent, expr, name] = throws;
        return `${indent}__throws(${line}, () => (${expr}), '${name}');`;
      }
      if (result) {
        checks.push(line);
        const [, indent, expr, value] = result;
        return `${indent}__equals(${line}, ${expr}, ${value});`;
      }
      return text;
    })
    .join('\n');
  return { module: `${body}\n${HELPERS}`, checks };
}

const HELPERS = `
function __normalize(value) {
  // Intl uses no-break spaces in some locales; the docs use plain ones.
  return typeof value === 'string' ? value.replace(/[\\u00a0\\u202f]/g, ' ') : value;
}
function __equals(line, actual, expected) {
  globalThis.__docsRan.add(line);
  expect(__normalize(actual), \`line \${line}\`).toStrictEqual(__normalize(expected));
}
function __throws(line, fn, name) {
  globalThis.__docsRan.add(line);
  // React logs errors thrown while rendering; the sample expects this one.
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
  let error;
  try {
    fn();
  } catch (caught) {
    error = caught;
  } finally {
    quiet.mockRestore();
  }
  expect(error?.name, \`line \${line}\`).toBe(name);
}
`;

// Inside the project, so samples resolve react and @bloombug/money from its
// node_modules.
const dir = join(root, 'node_modules/.cache/docs-samples');
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe.each(files)('%s', (file) => {
  const list = samples(file);

  it('has code samples', () => {
    expect(list.length).toBeGreaterThan(0);
  });

  it.each(list.map((s) => [`line ${s.line}`, s] as const))(
    'runs the sample at %s',
    async (_, sample) => {
      const path = join(
        dir,
        `${sample.file.replace(/\W/g, '_')}-${sample.line}.tsx`
      );
      const { module, checks } = compile(sample);
      writeFileSync(path, module);
      ran.clear();
      await expect(import(pathToFileURL(path).href)).resolves.toBeDefined();
      expect(checks.filter((line) => !ran.has(line))).toEqual([]);
    }
  );
});

describe.each(PROSE)('%s', (file) => {
  it('has no code samples', () => {
    expect(blocks(file)).toEqual([]);
  });
});
