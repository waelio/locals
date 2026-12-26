import type { en } from './locales/en.js';

export type LocaleCode =
  | 'en'
  | 'ar'
  | 'de'
  | 'es'
  | 'fa'
  | 'he'
  | 'hi'
  | 'it'
  | 'ms'
  | 'ru'
  | 'tr'
  | 'uz';

export type TextDirection = 'ltr' | 'rtl';

export interface LocaleMeta {
  readonly code: LocaleCode;
  readonly name: string;
  readonly nativeName: string;
  readonly dir: TextDirection;
  readonly bcp47: string;
  readonly flag: string;
}

export interface MessageTree {
  readonly [key: string]: string | MessageTree;
}

export interface MutableMessageTree {
  [key: string]: string | MutableMessageTree;
}

export type BaseLocaleMessages = typeof en;

type DotPrefix<K extends string, P extends string> = P extends ''
  ? K
  : `${K}.${P}`;

export type DotPath<T> = T extends string
  ? ''
  : {
      [K in Extract<keyof T, string>]: T[K] extends string
        ? K
        : DotPrefix<K, DotPath<T[K]>>;
    }[Extract<keyof T, string>];

export type LocaleKey = DotPath<BaseLocaleMessages>;

export type DeepPartial<T> = T extends string
  ? string
  : {
      [K in keyof T]?: DeepPartial<T[K]>;
    };

export type LocaleOverrides = Partial<Record<LocaleCode, MessageTree>> & {
  readonly [locale: string]: MessageTree | undefined;
};

export type TranslateParams = Record<
  string,
  string | number | boolean | null | undefined
>;

export interface TranslatorOptions {
  /** Initial active locale (normalized; defaults to `'en'`). */
  locale?: string;
  /** Fallback locale when a key is missing from the active locale (defaults to `'en'`). */
  fallbackLocale?: string;
  /** Optional project-specific overrides deep-merged onto the built-in 12 locales. */
  messages?: LocaleOverrides;
  /** Optional handler invoked when a key is missing in both active and fallback locales. */
  missingKey?: (key: string, locale: string) => string;
}

export interface Translator {
  readonly locale: string;
  readonly fallbackLocale: string;
  readonly dir: TextDirection;
  readonly meta: LocaleMeta;
  readonly messages: Record<string, MutableMessageTree>;
  setLocale(locale: string): string;
  has(key: string, locale?: string): boolean;
  t(key: LocaleKey | (string & {}), params?: TranslateParams): string;
}
