export {
  locales,
  en,
  ar,
  de,
  es,
  fa,
  he,
  hi,
  it,
  ms,
  ru,
  tr,
  uz,
} from './locales/index.js';

export {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  RTL_LOCALES,
  LOCALE_METADATA,
  LOCALE_LIST,
  isSupportedLocale,
  normalizeLocale,
  isRtl,
  getDirection,
  getLocaleMeta,
} from './metadata.js';

export { getLocale, mergeMessages, mergeLocales } from './merge.js';

export {
  interpolate,
  resolveKey,
  t,
  createTranslator,
} from './translate.js';

export type {
  LocaleCode,
  TextDirection,
  LocaleMeta,
  MessageTree,
  MutableMessageTree,
  BaseLocaleMessages,
  DotPath,
  LocaleKey,
  DeepPartial,
  LocaleOverrides,
  TranslateParams,
  TranslatorOptions,
  Translator,
} from './types.js';
