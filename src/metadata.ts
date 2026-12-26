import type { LocaleCode, LocaleMeta, TextDirection } from './types.js';

export const DEFAULT_LOCALE: LocaleCode = 'en';

export const SUPPORTED_LOCALES: readonly LocaleCode[] = [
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
] as const;

export const RTL_LOCALES: readonly LocaleCode[] = ['ar', 'fa', 'he'] as const;

const RTL_SET: ReadonlySet<string> = new Set(RTL_LOCALES);
const SUPPORTED_SET: ReadonlySet<string> = new Set(SUPPORTED_LOCALES);

const LEGACY_ISO_MAP: Readonly<Record<string, string>> = {
  iw: 'he',
  in: 'id',
  ji: 'yi',
};

export const LOCALE_METADATA: Readonly<Record<LocaleCode, LocaleMeta>> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    dir: 'ltr',
    bcp47: 'en',
    flag: '🇬🇧',
  },
  ar: {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    dir: 'rtl',
    bcp47: 'ar',
    flag: '🇸🇦',
  },
  de: {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    dir: 'ltr',
    bcp47: 'de',
    flag: '🇩🇪',
  },
  es: {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    dir: 'ltr',
    bcp47: 'es',
    flag: '🇪🇸',
  },
  fa: {
    code: 'fa',
    name: 'Persian',
    nativeName: 'فارسی',
    dir: 'rtl',
    bcp47: 'fa',
    flag: '🇮🇷',
  },
  he: {
    code: 'he',
    name: 'Hebrew',
    nativeName: 'עברית',
    dir: 'rtl',
    bcp47: 'he',
    flag: '🇮🇱',
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिन्दी',
    dir: 'ltr',
    bcp47: 'hi',
    flag: '🇮🇳',
  },
  it: {
    code: 'it',
    name: 'Italian',
    nativeName: 'Italiano',
    dir: 'ltr',
    bcp47: 'it',
    flag: '🇮🇹',
  },
  ms: {
    code: 'ms',
    name: 'Malay',
    nativeName: 'Bahasa Melayu',
    dir: 'ltr',
    bcp47: 'ms',
    flag: '🇲🇾',
  },
  ru: {
    code: 'ru',
    name: 'Russian',
    nativeName: 'Русский',
    dir: 'ltr',
    bcp47: 'ru',
    flag: '🇷🇺',
  },
  tr: {
    code: 'tr',
    name: 'Turkish',
    nativeName: 'Türkçe',
    dir: 'ltr',
    bcp47: 'tr',
    flag: '🇹🇷',
  },
  uz: {
    code: 'uz',
    name: 'Uzbek',
    nativeName: 'Oʻzbekcha',
    dir: 'ltr',
    bcp47: 'uz',
    flag: '🇺🇿',
  },
};

export const LOCALE_LIST: readonly LocaleMeta[] = SUPPORTED_LOCALES.map(
  (code) => LOCALE_METADATA[code]
);

export function isSupportedLocale(code: string | null | undefined): code is LocaleCode {
  if (!code) return false;
  return SUPPORTED_SET.has(code);
}

export function normalizeLocale<T extends string = LocaleCode>(
  input: string | null | undefined,
  available: readonly T[] = SUPPORTED_LOCALES as readonly T[]
): T | null {
  if (!input) return null;

  const cleaned = String(input).trim().toLowerCase().replace(/_/g, '-');
  if (!cleaned) return null;

  const exact = available.find((code) => code.toLowerCase() === cleaned);
  if (exact) return exact;

  const base = cleaned.split('-')[0];
  const mapped = LEGACY_ISO_MAP[base] ?? base;

  const match = available.find((code) => code.toLowerCase() === mapped);
  return match ?? null;
}

export function isRtl(code: string | null | undefined): boolean {
  if (!code) return false;
  const cleaned = String(code).trim().toLowerCase().replace(/_/g, '-');
  const base = cleaned.split('-')[0];
  const mapped = LEGACY_ISO_MAP[base] ?? base;
  return RTL_SET.has(mapped);
}

export function getDirection(code: string | null | undefined): TextDirection {
  return isRtl(code) ? 'rtl' : 'ltr';
}

export function getLocaleMeta(code: string | null | undefined): LocaleMeta {
  const normalized = normalizeLocale(code) ?? DEFAULT_LOCALE;
  return LOCALE_METADATA[normalized];
}
