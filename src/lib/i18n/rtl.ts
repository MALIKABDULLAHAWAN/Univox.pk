import { useEffect } from 'react';
import { getUserLanguage, isRtl } from '@/lib/i18n';

export function useRTLSupport() {
  useEffect(() => {
    const lang = getUserLanguage();
    const shouldBeRtl = isRtl(lang);

    if (shouldBeRtl) {
      document.documentElement.dir = 'rtl';
      document.documentElement.lang = lang;
    } else {
      document.documentElement.dir = 'ltr';
      document.documentElement.lang = 'en';
    }
  }, []);
}
