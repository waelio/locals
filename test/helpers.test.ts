import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  LOCALE_LIST,
  RTL_LOCALES,
  createTranslator,
  getDirection,
  getLocale,
  getLocaleMeta,
  interpolate,
  isRtl,
  isSupportedLocale,
  locales,
  mergeLocales,
  mergeMessages,
  normalizeLocale,
  resolveKey,
  t,
} from '../src/index.js';

describe('metadata and normalization', () => {
  it('normalizes regional tags, underscores, case, and legacy ISO codes', () => {
    expect(normalizeLocale('en-US')).toBe('en');
    expect(normalizeLocale('AR_eg')).toBe('ar');
    expect(normalizeLocale('iw')).toBe('he');
    expect(normalizeLocale('iw-IL')).toBe('he');
    expect(normalizeLocale('  tr-TR  ')).toBe('tr');
    expect(normalizeLocale('fr-FR')).toBeNull();
    expect(normalizeLocale('')).toBeNull();
    expect(normalizeLocale(null)).toBeNull();
  });

  it('supports custom available locale lists in normalizeLocale', () => {
    expect(normalizeLocale('fr-CA', ['en', 'fr'])).toBe('fr');
    expect(normalizeLocale('ar', ['en', 'fr'])).toBeNull();
  });

  it('detects RTL and text direction accurately', () => {
    for (const rtl of RTL_LOCALES) {
      expect(isRtl(rtl)).toBe(true);
      expect(getDirection(rtl)).toBe('rtl');
    }
    expect(isRtl('ar-EG')).toBe(true);
    expect(isRtl('iw')).toBe(true);
    expect(isRtl('en-US')).toBe(false);
    expect(getDirection('de')).toBe('ltr');
    expect(getDirection(undefined)).toBe('ltr');
  });

  it('returns metadata with safe fallback to default locale', () => {
    expect(isSupportedLocale('ar')).toBe(true);
    expect(isSupportedLocale('xx')).toBe(false);
    expect(LOCALE_LIST).toHaveLength(12);
    expect(getLocaleMeta('he').nativeName).toBe('עברית');
    expect(getLocaleMeta('he').dir).toBe('rtl');
    expect(getLocaleMeta('unknown').code).toBe(DEFAULT_LOCALE);
  });
});

describe('getLocale and merge helpers', () => {
  it('returns matching locale or falls back to en', () => {
    expect(getLocale('ar').welcome).toBe(locales.ar.welcome);
    expect(getLocale('he-IL').welcome).toBe(locales.he.welcome);
    expect(getLocale('xx').welcome).toBe(locales.en.welcome);
  });

  it('deep-merges overrides without mutating base locales', () => {
    const originalTitle = locales.en.general.SiteTitle;
    const merged = mergeLocales({
      en: {
        general: { SiteTitle: 'My Shop' },
        shop: { cart: 'Cart' },
      },
      fr: {
        welcome: 'Bienvenue',
      },
    });

    expect((merged.en.general as Record<string, string>).SiteTitle).toBe(
      'My Shop'
    );
    expect((merged.en.general as Record<string, string>).Home).toBe('Home');
    expect((merged.en.shop as Record<string, string>).cart).toBe('Cart');
    expect(merged.fr.welcome).toBe('Bienvenue');
    expect(merged.ar.welcome).toBe(locales.ar.welcome);
    // Original built-in object remains untouched
    expect(locales.en.general.SiteTitle).toBe(originalTitle);
  });

  it('ignores prototype-pollution keys during merge', () => {
    const malicious = JSON.parse(
      '{"__proto__":{"polluted":"yes"},"constructor":{"bad":"yes"},"safe":"ok"}'
    );
    const merged = mergeMessages(locales.en, malicious);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(merged.safe).toBe('ok');
  });
});

describe('translation helpers', () => {
  it('interpolates parameters and preserves missing placeholders', () => {
    expect(interpolate('Hello {name}!', { name: 'Wael' })).toBe('Hello Wael!');
    expect(interpolate('{a} + {b} = {c}', { a: 2, b: 3 })).toBe('2 + 3 = {c}');
    expect(interpolate('{name}', { name: null })).toBe('{name}');
  });

  it('resolves nested keys and rejects unsafe path segments', () => {
    expect(resolveKey(locales.en, 'auth.signIn')).toBe('Sign In');
    expect(resolveKey(locales.en, 'errors.network')).toContain('Network error');
    expect(resolveKey(locales.en, '__proto__.toString')).toBeUndefined();
    expect(resolveKey(locales.en, 'does.not.exist')).toBeUndefined();
  });

  it('translates directly with stateless t()', () => {
    expect(t(locales.en, 'general.SiteTitle', { name: 'Waelio' })).toBe(
      'Waelio'
    );
    expect(t(locales.ar, 'missing.key')).toBe('missing.key');
  });

  it('creates a stateful translator with fallback chain and custom overrides', () => {
    const i18n = createTranslator({
      locale: 'ar-SA',
      messages: {
        en: { custom: { hello: 'Hello {user}' } },
      },
    });

    expect(i18n.locale).toBe('ar');
    expect(i18n.dir).toBe('rtl');
    expect(i18n.meta.code).toBe('ar');
    expect(i18n.t('welcome')).toBe(locales.ar.welcome);
    expect(i18n.t('errors.unauthorized')).toBe(locales.ar.errors.unauthorized);

    // Falls back to en when custom key is only defined in en
    expect(i18n.has('custom.hello')).toBe(false);
    expect(i18n.has('custom.hello', 'en')).toBe(true);
    expect(i18n.t('custom.hello', { user: 'Wael' })).toBe('Hello Wael');

    // Switches locale cleanly and ignores unknown locales
    expect(i18n.setLocale('he-IL')).toBe('he');
    expect(i18n.dir).toBe('rtl');
    expect(i18n.t('welcome')).toBe(locales.he.welcome);
    expect(i18n.setLocale('unknown')).toBe('he');

    // Missing key handler
    const withHandler = createTranslator({
      missingKey: (key, locale) => `[${locale}:${key}]`,
    });
    expect(withHandler.t('nope.key')).toBe('[en:nope.key]');
  });
});
