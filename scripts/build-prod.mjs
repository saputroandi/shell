// Build shell dengan manifest produksi, lalu kembalikan manifest dev apa adanya
// (walau build gagal), supaya working tree tidak berubah.
import { copyFileSync, existsSync, unlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const dir = 'public';
const manifest = `${dir}/federation.manifest.json`;
const prod = `${dir}/federation.manifest.prod.json`;
const backup = `${dir}/federation.manifest.json.bak`;

copyFileSync(manifest, backup);
let code = 1;
try {
  copyFileSync(prod, manifest);
  code = spawnSync('npx', ['ng', 'build'], { stdio: 'inherit', shell: true }).status ?? 1;
} finally {
  if (existsSync(backup)) {
    copyFileSync(backup, manifest);
    unlinkSync(backup);
  }
}
process.exit(code);
