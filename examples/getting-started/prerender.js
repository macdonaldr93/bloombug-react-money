// Renders the cart on the server and writes it into the built index.html,
// where the browser hydrates it. Run by `npm run build`.
import { readFileSync, writeFileSync } from 'node:fs';
import { render } from './dist/server/server.js';

const file = 'dist/client/index.html';
const html = render();
const page = readFileSync(file, 'utf8');
const root = '<div id="root"></div>';
if (!page.includes(root)) throw new Error(`${file} has no ${root}`);
writeFileSync(file, page.replace(root, `<div id="root">${html}</div>`));

console.log(html.replaceAll('</tr>', '</tr>\n'));
