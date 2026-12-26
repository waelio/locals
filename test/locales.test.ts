import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SUPPORTED_LOCALES, locales } from '../src/index.js';

function flatten(
  obj: Record<string, unknown>,
  prefix = ''
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flatten(value as Record<string, unknown>, path));
    } else {
      result[path] = value;
    }
  }
  return result;
}

function extractPlaceholders(value: string): string[] {
  return [...value.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]).sort();
}

describe('locale files integrity', () => {
  const localesDir = join(process.cwd(), 'locales');
  const rawByLocale = Object.fromEntries(
    SUPPORTED_LOCALES.map((code) => {
      const content = readFileSync(
        join(localesDir, `${code}.json`),
        'utf8'
      ).replace(/\r\n/g, '\n');
      return [code, JSON.parse(content) as Record<string, unknown>];
    })
  );

  const enFlat = flatten(rawByLocale.en);
  const enKeys = Object.keys(enFlat).sort();

  it('includes all 12 expected languages', () => {
    expect(SUPPORTED_LOCALES).toHaveLength(12);
    expect(Object.keys(locales).sort()).toEqual([...SUPPORTED_LOCALES].sort());
  });

  it('keeps generated TypeScript modules identical to canonical JSON files', () => {
    for (const code of SUPPORTED_LOCALES) {
      expect(locales[code]).toEqual(rawByLocale[code]);
    }
  });

  it('has 100% key parity across all 12 locales', () => {
    for (const code of SUPPORTED_LOCALES) {
      const flat = flatten(rawByLocale[code]);
      expect(Object.keys(flat).sort(), `key mismatch in ${code}.json`).toEqual(
        enKeys
      );
    }
  });

  it('contains only non-empty string leaf values', () => {
    for (const code of SUPPORTED_LOCALES) {
      const flat = flatten(rawByLocale[code]);
      for (const [key, value] of Object.entries(flat)) {
        expect(typeof value, `${code}.${key} should be string`).toBe('string');
        expect(
          (value as string).trim().length,
          `${code}.${key} should not be empty`
        ).toBeGreaterThan(0);
      }
    }
  });

  it('preserves identical {placeholder} variables across all 12 locales', () => {
    for (const code of SUPPORTED_LOCALES) {
      const flat = flatten(rawByLocale[code]);
      for (const key of enKeys) {
        const expectedVars = extractPlaceholders(enFlat[key] as string);
        const actualVars = extractPlaceholders(flat[key] as string);
        expect(
          actualVars,
          `placeholder mismatch at ${code}.${key}`
        ).toEqual(expectedVars);
      }
    }
  });

  it('contains no app-specific peace2074 brand strings', () => {
    for (const code of SUPPORTED_LOCALES) {
      const flat = flatten(rawByLocale[code]);
      for (const [key, value] of Object.entries(flat)) {
        expect(
          String(value),
          `unexpected brand string at ${code}.${key}`
        ).not.toMatch(/peace2074|quran|tasbeeh|athan/i);
      }
    }
  });

  it('lists all 12 language names in general.languageNames for every locale', () => {
    for (const code of SUPPORTED_LOCALES) {
      const languageNames = locales[code].general.languageNames;
      expect(Object.keys(languageNames).sort()).toEqual(
        [...SUPPORTED_LOCALES].sort()
      );
    }
  });
});
