import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const LanguageContext = createContext(null);

const SUPPORTED_LANGUAGES = ['zh-TW', 'en'];
const DEFAULT_LANGUAGE = 'zh-TW';

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('language');
    if (saved && SUPPORTED_LANGUAGES.includes(saved)) {
      return saved;
    }
    // 嘗試從瀏覽器語言設定判斷
    const browserLang = navigator.language;
    if (browserLang.startsWith('zh')) {
      return 'zh-TW';
    }
    if (browserLang.startsWith('en')) {
      return 'en';
    }
    return DEFAULT_LANGUAGE;
  });

  const [messages, setMessages] = useState({});
  const [loading, setLoading] = useState(true);

  // 動態載入語言檔案
  const loadTranslations = useCallback(async (lang) => {
    setLoading(true);
    try {
      let module;
      if (lang === 'zh-TW') {
        module = await import('../i18n/locales/zh-TW.json');
      } else {
        module = await import('../i18n/locales/en.json');
      }
      setMessages(module.default);
    } catch (error) {
      console.error('Failed to load translations:', error);
      // 載入失敗時使用預設語言
      if (lang !== DEFAULT_LANGUAGE) {
        const fallback = await import('../i18n/locales/zh-TW.json');
        setMessages(fallback.default);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTranslations(language);
  }, [language, loadTranslations]);

  // 切換語言
  const changeLanguage = useCallback((lang) => {
    if (SUPPORTED_LANGUAGES.includes(lang)) {
      setLanguage(lang);
      localStorage.setItem('language', lang);
      // 更新 HTML lang 屬性
      document.documentElement.lang = lang;
    }
  }, []);

  // 翻譯函數
  const t = useCallback((key, params = {}) => {
    // 支援巢狀 key，例如 'auth.login'
    const keys = key.split('.');
    let message = keys.reduce((obj, k) => obj?.[k], messages);

    if (message === undefined) {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }

    // 替換參數，例如 t('hello', { name: 'World' }) => 'Hello {name}' => 'Hello World'
    if (typeof message === 'string') {
      Object.entries(params).forEach(([k, v]) => {
        message = message.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
      });
    }

    return message;
  }, [messages]);

  // 取得多語言物件的本地化值
  const getLocalized = useCallback((obj, fallback = '') => {
    if (!obj) return fallback;
    if (typeof obj === 'string') return obj;
    return obj[language] || obj['zh-TW'] || obj['en'] || fallback;
  }, [language]);

  const value = {
    language,
    changeLanguage,
    t,
    getLocalized,
    loading,
    supportedLanguages: SUPPORTED_LANGUAGES,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export default LanguageContext;
