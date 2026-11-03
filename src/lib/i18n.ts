// Language and RTL detection utilities for UniVox PK

export const locales = ['en', 'ur', 'ps'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

// Direction utilities
export function isRtl(locale: string): boolean {
  return ['ur', 'ps', 'ar', 'fa', 'he'].includes(locale);
}

export function dirAttr(locale: string): 'ltr' | 'rtl' {
  return isRtl(locale) ? 'rtl' : 'ltr';
}

// Language detection based on browser/OS
export function getUserLanguage(): Locale {
  if (typeof window !== 'undefined' && window.navigator) {
    const lang = window.navigator.language?.split('-')[0] ?? 'en';
    return ['ur', 'ps'].includes(lang) ? (lang as Locale) : defaultLocale;
  }
  return defaultLocale;
}
