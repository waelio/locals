import { locales } from './locales/index.js';
import { DEFAULT_LOCALE, normalizeLocale } from './metadata.js';
import type {
  LocaleCode,
  LocaleOverrides,
  MessageTree,
  MutableMessageTree,
} from './types.js';

const UNSAFE_KEYS: ReadonlySet<string> = new Set([
  '__proto__',
  'constructor',
  'prototype',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function cloneTree(tree: MessageTree): MutableMessageTree {
  const copy: MutableMessageTree = {};
  for (const [key, value] of Object.entries(tree)) {
    if (UNSAFE_KEYS.has(key)) continue;
    copy[key] = isPlainObject(value)
      ? cloneTree(value as MessageTree)
      : String(value);
  }
  return copy;
}

/**
 * Immutably deep-merge override messages onto a base message tree.
 */
export function mergeMessages(
  base: MessageTree,
  overrides?: MessageTree
): MutableMessageTree {
  const result = cloneTree(base);
  if (!overrides || !isPlainObject(overrides)) {
    return result;
  }

  for (const [key, overrideVal] of Object.entries(overrides)) {
    if (UNSAFE_KEYS.has(key) || overrideVal === undefined) continue;

    const baseVal = result[key];
    if (isPlainObject(overrideVal)) {
      result[key] = isPlainObject(baseVal)
        ? mergeMessages(baseVal, overrideVal as MessageTree)
        : cloneTree(overrideVal as MessageTree);
    } else {
      result[key] = String(overrideVal);
    }
  }

  return result;
}

/**
 * Return the message dictionary for a locale code (normalized, falling back to `'en'`).
 */
export function getLocale(
  code: string | null | undefined,
  source: Readonly<Record<string, MessageTree>> = locales
): MessageTree {
  const available = Object.keys(source);
  const normalized = normalizeLocale(code, available);
  if (normalized && source[normalized]) {
    return source[normalized];
  }
  return source[DEFAULT_LOCALE] ?? locales[DEFAULT_LOCALE];
}

/**
 * Immutably deep-merge per-locale project overrides onto all 12 built-in locales
 * (or a custom base dictionary). Additional custom locale codes in `overrides`
 * are also preserved.
 */
export function mergeLocales(
  overrides?: LocaleOverrides,
  base: Readonly<Record<string, MessageTree>> = locales
): Record<LocaleCode, MutableMessageTree> & Record<string, MutableMessageTree> {
  const merged: Record<string, MutableMessageTree> = {};

  for (const [code, baseTree] of Object.entries(base)) {
    if (UNSAFE_KEYS.has(code)) continue;
    const overrideTree = overrides?.[code];
    merged[code] = overrideTree
      ? mergeMessages(baseTree, overrideTree)
      : cloneTree(baseTree);
  }

  if (overrides) {
    for (const [code, overrideTree] of Object.entries(overrides)) {
      if (UNSAFE_KEYS.has(code) || !overrideTree || code in merged) continue;
      merged[code] = cloneTree(overrideTree);
    }
  }

  return merged as Record<LocaleCode, MutableMessageTree> &
    Record<string, MutableMessageTree>;
}
