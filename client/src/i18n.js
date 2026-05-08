import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation JSON resources
import translationEN from './locales/en/translation.json';
import translationTA from './locales/ta/translation.json';
import translationHI from './locales/hi/translation.json';
import translationTE from './locales/te/translation.json';
import translationML from './locales/ml/translation.json';

const resources = {
  en: { translation: translationEN },
  ta: { translation: translationTA },
  hi: { translation: translationHI },
  te: { translation: translationTE },
  ml: { translation: translationML }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('language') || 'en', // Default language or from cache
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false // React already escapes string contents
    }
  });

export default i18n;
