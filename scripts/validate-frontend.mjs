import { readFile } from 'node:fs/promises';
import { parse } from '@babel/parser';

const source = await readFile(new URL('../src/frontend/index.jsx', import.meta.url), 'utf8');
parse(source, {
  sourceType: 'module',
  plugins: ['jsx'],
});
process.stdout.write('Forge UI Kit JSX parsed successfully.\n');
