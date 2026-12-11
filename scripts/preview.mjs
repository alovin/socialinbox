// Builds the theme preview page into dist/preview.
// Usage: node scripts/preview.mjs, then open dist/preview/index.html
//   ?theme=gmail-style|outlook-style  &thread=p0
import * as esbuild from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('dist/preview', { recursive: true });
await esbuild.build({
  entryPoints: ['src/preview/preview.ts'],
  outfile: 'dist/preview/preview.js',
  bundle: true,
  format: 'iife',
  logLevel: 'info',
});
await writeFile(
  'dist/preview/index.html',
  '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview</title></head><body><script src="preview.js"></script></body></html>',
);
