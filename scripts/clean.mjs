import { rmSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
for (const dir of ['dist', 'dist-cjs']) {
  rmSync(join(root, dir), { recursive: true, force: true });
}
