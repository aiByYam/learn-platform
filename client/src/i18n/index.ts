import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import my from './locales/my.json';

export type SupportedLanguage = 'en' | 'my';

const STORAGE_KEY = 'learnhub_lang';

function getInitialLanguage(): SupportedLanguage {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'my') {
      return saved;
    }
  } catch {
    // Ignore storage read error
  }
  return 'en';
}

export function applyDocumentLanguage(lang: SupportedLanguage): void {
  document.documentElement.lang = lang;
  document.documentElement.classList.remove('font-en', 'font-my');
  document.documentElement.classList.add(lang === 'my' ? 'font-my' : 'font-en');
}

const initialLanguage = getInitialLanguage();
applyDocumentLanguage(initialLanguage);

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    my: { translation: my },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export function changeAppLanguage(lang: SupportedLanguage): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Ignore storage write error
  }
  applyDocumentLanguage(lang);
  void i18n.changeLanguage(lang);
}

export default i18n;
