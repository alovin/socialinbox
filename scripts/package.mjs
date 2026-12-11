// Zips dist/chrome and dist/firefox into release archives.
// Usage: npm run build && node scripts/package.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));

for (const target of ['chrome', 'firefox']) {
  const dir = `dist/${target}`;
  if (!existsSync(`${dir}/manifest.json`)) throw new Error(`${dir} is missing; run npm run build first`);
  const zip = `dist/socialinbox-${version}-${target}.zip`;
  rmSync(zip, { force: true });
  execFileSync('zip', ['-r', '-X', '-q', `../${zip.slice('dist/'.length)}`, '.'], { cwd: dir });
  console.log(`Wrote ${zip}`);
}
