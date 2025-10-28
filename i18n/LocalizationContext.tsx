import React, { createContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { Language } from '../types';

type Translations = {
  [key in Language]?: { [key: string]: string };
};

type LocalizationContextType = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string,
    options?: { [key: string]: string | number }
  ) => string;
};

export const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const LocalizationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(Language.FR);
  const [translations, setTranslations] = useState<Translations>({});
  
  useEffect(() => {
    const loadTranslations = async () => {
      try {
        const [en, fr, es] = await Promise.all([
          fetch('/i18n/en.json').then(res => res.json()),
          fetch('/i18n/fr.json').then(res => res.json()),
          fetch('/i18n/es.json').then(res => res.json())
        ]);
        setTranslations({ en, fr, es });
      } catch (error) {
        console.error('Failed to load translations:', error);
      }
    };
    loadTranslations();
  }, []);

  useEffect(() => {
    const savedLang = localStorage.getItem('usalli-lang');
    if (savedLang && Object.values(Language).includes(savedLang as Language)) {
      setLanguage(savedLang as Language);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('usalli-lang', lang);
  }

  const t = useCallback((key: string, options?: { [key: string]: string | number }) => {
    const langFile = translations[language];
    if (!langFile) {
        return key; // Return key if translations are not loaded yet
    }
    let text = langFile[key] || key;

    if (options) {
      Object.keys(options).forEach(optKey => {
        text = text.replace(`{{${optKey}}}`, String(options[optKey]));
      });
    }

    return text;
  }, [language, translations]);

  return (
    <LocalizationContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LocalizationContext.Provider>
  );
};
