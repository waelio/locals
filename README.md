# `@waelio/locals`

Framework-agnostic, zero-dependency 12-language UI translation files and lightweight helpers for any JavaScript, TypeScript, or raw-JSON project.

## Install

```bash
npm install @waelio/locals
```

## Supported Languages (12)

| Code | Language | Native Name | Direction |
| ---- | -------- | ----------- | --------- |
| `en` | English | English | `ltr` |
| `ar` | Arabic | العربية | `rtl` |
| `de` | German | Deutsch | `ltr` |
| `es` | Spanish | Español | `ltr` |
| `fa` | Persian | فارسی | `rtl` |
| `he` | Hebrew | עברית | `rtl` |
| `hi` | Hindi | हिन्दी | `ltr` |
| `it` | Italian | Italiano | `ltr` |
| `ms` | Malay | Bahasa Melayu | `ltr` |
| `ru` | Russian | Русский | `ltr` |
| `tr` | Turkish | Türkçe | `ltr` |
| `uz` | Uzbek | Oʻzbekcha | `ltr` |

## Included Namespaces

Each locale file contains **199 aligned keys** across 12 generic namespaces:

`welcome` · `notfound` · `button` · `general` · `navigation` · `auth` · `contact` · `profile` · `settings` · `account` · `consent` · `errors`

## Usage

### 1. Import all locales or a single language

```ts
// All 12 languages
import { locales } from '@waelio/locals';
console.log(locales.ar.welcome); // "مرحباً"

// Single language (tree-shakeable subpath)
import ar from '@waelio/locals/locales/ar';
console.log(ar.auth.signIn);
```

### 2. Import raw JSON directly

```ts
import en from '@waelio/locals/json/en.json' with { type: 'json' };
```

Raw files also live in `node_modules/@waelio/locals/locales/*.json` for non-JS tools.

### 3. Layer your project's own keys on top

```ts
import { mergeLocales } from '@waelio/locals';

export const messages = mergeLocales({
  en: {
    general: { SiteTitle: 'My App' },
    shop: { addToCart: 'Add to Cart' },
  },
  ar: {
    general: { SiteTitle: 'تطبيقي' },
    shop: { addToCart: 'أضف إلى السلة' },
  },
});
```

`mergeLocales` never mutates the built-in dictionaries and works cleanly with any i18n library or custom setup.

### 4. Built-in lookup, interpolation & RTL helpers

```ts
import {
  createTranslator,
  t,
  getLocale,
  isRtl,
  normalizeLocale,
  LOCALE_LIST,
} from '@waelio/locals';

// Stateful translator with automatic fallback to English
const i18n = createTranslator({
  locale: 'ar-EG',
  messages: {
    en: { greeting: 'Hello {name}' },
  },
});

i18n.locale; // "ar"
i18n.dir; // "rtl"
i18n.t('errors.network'); // Arabic network error
i18n.t('greeting', { name: 'Wael' }); // "Hello Wael" (fallback to en)

// Stateless helpers
t(getLocale('he-IL'), 'general.SiteTitle', { name: 'Waelio' }); // "Waelio"
isRtl('fa'); // true
normalizeLocale('iw-IL'); // "he"
LOCALE_LIST; // [{ code, name, nativeName, dir, bcp47, flag }, ...]
```

## Updating Translations

`locales/*.json` is the single source of truth. After editing any JSON file:

```bash
npm run generate:locales
npm test
npm run build
```

`npm test` enforces 100% key parity, non-empty values, and matching `{placeholder}` variables across all 12 languages.

## License

MIT
