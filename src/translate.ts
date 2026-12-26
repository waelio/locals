import { mergeLocales } from './merge.js';
import {
  DEFAULT_LOCALE,
  getDirection,
  getLocaleMeta,
  normalizeLocale,
} from './metadata.js';
import type {
  LocaleKey,
  LocaleMeta,
  MessageTree,
  TextDirection,
  TranslateParams,
  Translator,
  TranslatorOptions,
} from './types.js';

const UNSAFE_SEGMENTS: ReadonlySet<string> = new Set([
  '__proto__',
  'constructor',
  'prototype',
]);

/**
 * Replace `{key}` placeholders in a translation string with values from `params`.
 */
export function interpolate(
  template: string,
  params?: TranslateParams
): string {
  if (!params) return template;

  return template.replace(/\{([^}]+)\}/g, (match, rawKey: string) => {
    const key = rawKey.trim();
    if (!Object.prototype.hasOwnProperty.call(params, key)) {
      return match;
    }
    const value = params[key];
    if (value === undefined || value === null) {
      return match;
    }
    return String(value);
  });
}

/**
 * Resolve a dot-separated key path (e.g. `'auth.signIn'`) against a message tree.
 */
export function resolveKey(
  messages: MessageTree | undefined,
  key: string
): string | undefined {
  if (!messages || !key) return undefined;

  if (Object.prototype.hasOwnProperty.call(messages, key)) {
    const direct = messages[key];
    if (typeof direct === 'string') return direct;
  }

  const segments = key.split('.');
  let current: string | MessageTree | undefined = messages;

  for (const segment of segments) {
    if (
      !segment ||
      UNSAFE_SEGMENTS.has(segment) ||
      typeof current !== 'object' ||
      current === null ||
      !Object.prototype.hasOwnProperty.call(current, segment)
    ) {
      return undefined;
    }
    current = current[segment];
  }

  return typeof current === 'string' ? current : undefined;
}

/**
 * Pure one-shot lookup and interpolation against a single message tree.
 */
export function t(
  messages: MessageTree,
  key: LocaleKey | (string & {}),
  params?: TranslateParams
): string {
  const value = resolveKey(messages, key);
  return value !== undefined ? interpolate(value, params) : key;
}

/**
 * Create a lightweight, framework-agnostic translator backed by the 12 built-in
 * locales plus any optional project-specific overrides.
 */
export function createTranslator(options: TranslatorOptions = {}): Translator {
  const allMessages = mergeLocales(options.messages);
  const available = Object.keys(allMessages);

  const fallbackLocale =
    normalizeLocale(options.fallbackLocale, available) ?? DEFAULT_LOCALE;
  let activeLocale =
    normalizeLocale(options.locale, available) ?? fallbackLocale;

  const missingKey = options.missingKey ?? ((key: string) => key);

  return {
    get locale(): string {
      return activeLocale;
    },
    get fallbackLocale(): string {
      return fallbackLocale;
    },
    get dir(): TextDirection {
      return getDirection(activeLocale);
    },
    get meta(): LocaleMeta {
      return getLocaleMeta(activeLocale);
    },
    get messages() {
      return allMessages;
    },
    setLocale(nextLocale: string): string {
      const normalized = normalizeLocale(nextLocale, available);
      if (normalized) {
        activeLocale = normalized;
      }
      return activeLocale;
    },
    has(key: string, locale?: string): boolean {
      const target = locale
        ? normalizeLocale(locale, available) ?? activeLocale
        : activeLocale;
      return resolveKey(allMessages[target], key) !== undefined;
    },
    t(key: LocaleKey | (string & {}), params?: TranslateParams): string {
      const activeValue = resolveKey(allMessages[activeLocale], key);
      if (activeValue !== undefined) {
        return interpolate(activeValue, params);
      }

      if (fallbackLocale !== activeLocale) {
        const fallbackValue = resolveKey(allMessages[fallbackLocale], key);
        if (fallbackValue !== undefined) {
          return interpolate(fallbackValue, params);
        }
      }

      return missingKey(key, activeLocale);
    },
  };
}
