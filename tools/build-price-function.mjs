// Puts the price job's two files into one that can be pasted into Supabase's website:
// supabase/functions/update-prices/{parse.js,index.ts} → supabase/setup/update-prices-function.ts
//   node tools/build-price-function.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url), read = f => readFileSync(new URL('supabase/functions/update-prices/' + f, root), 'utf8').replace(/\r\n/g, '\n');
export function bundle() {
  const index = read('index.ts'), parse = read('parse.js').replace(/^export /gm, ''), own = /^import \{[^}]*\} from '\.\/parse\.js';\n/m;
  if (!own.test(index) || /^import /m.test(parse)) throw Error('the imports are not what this script expects');
  const imports = index.match(/^import .*npm:.*\n/gm).join('');
  return `// @ts-nocheck
// Kitchen Academy: the price job, in one file to paste into a Supabase Edge Function called update-prices.
// Made by tools/build-price-function.mjs: change the files in supabase/functions/update-prices instead.
${imports}
// ---------- reading the reports ----------
${parse}
// ---------- the job ----------
${index.replace(/^(\/\/.*\n)+/, '').replace(/^import .*npm:.*\n/gm, '').replace(own, '')}`;
}
const out = new URL('supabase/setup/update-prices-function.ts', root);
writeFileSync(out, bundle());
console.log('wrote', out.pathname);
