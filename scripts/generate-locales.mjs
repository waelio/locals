import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const LOCALE_CODES = [
  'en',
  'ar',
  'de',
  'es',
  'fa',
  'he',
  'hi',
  'it',
  'ms',
  'ru',
  'tr',
  'uz',
];

const scriptDir = dirname(fileURLToPath(import.meta.url));
const rootDir = join(scriptDir, '..');
const localesDir = join(rootDir, 'locales');
const outDir = join(rootDir, 'src', 'locales');

mkdirSync(outDir, { recursive: true });

for (const code of LOCALE_CODES) {
  const jsonPath = join(localesDir, `${code}.json`);
  const raw = readFileSync(jsonPath, 'utf8').replace(/\r\n/g, '\n');
  const parsed = JSON.parse(raw);
  const serialized = JSON.stringify(parsed, null, 2);

  const tsContent =
    `// Auto-generated from locales/${code}.json — do not edit directly.\n` +
    `// Edit locales/${code}.json and run "npm run generate:locales".\n\n` +
    `export const ${code} = ${serialized} as const;\n\n` +
    `export default ${code};\n`;

  writeFileSync(join(outDir, `${code}.ts`), tsContent, 'utf8');
}

const imports = LOCALE_CODES.map(
  (code) => `import { ${code} } from './${code}.js';`
).join('\n');
const reexports = `export { ${LOCALE_CODES.join(', ')} };`;
const mapEntries = LOCALE_CODES.map((code) => `  ${code},`).join('\n');

const indexContent =
  `// Auto-generated from locales/*.json — do not edit directly.\n` +
  `// Run "npm run generate:locales" after updating any JSON file.\n\n` +
  `${imports}\n\n` +
  `${reexports}\n\n` +
  `export const locales = {\n${mapEntries}\n} as const;\n\n` +
  `export default locales;\n`;

writeFileSync(join(outDir, 'index.ts'), indexContent, 'utf8');
console.log(`Generated ${LOCALE_CODES.length} locale TypeScript modules in src/locales/`);
