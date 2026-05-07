
import { createContext, useContext, useState, ReactNode } from 'react';

export type Language = 'en' | 'kk';

interface Translations {
  [key: string]: {
    [key in Language]: string;
  };
}

export const translations: Translations = {
  // Common
  loading: { en: 'Loading...', kk: 'Жүктелуде...' },
  back: { en: 'Back', kk: 'Артқа' },
  save: { en: 'Save', kk: 'Сақтау' },
  cancel: { en: 'Cancel', kk: 'Болдырмау' },
  
  // Landing
  landingTitle: { en: 'Math Kingdom', kk: 'Математика Патшалығы' },
  landingSubtitle: { en: 'Master the ancient art of numbers and become the ultimate Wizard of Logic.', kk: 'Сандардың ежелгі өнерін меңгеріп, Логика сиқыршысы атаныңыз.' },
  login: { en: 'Login', kk: 'Кіру' },
  signup: { en: 'Sign Up', kk: 'Тіркелу' },
  email: { en: 'Email Address', kk: 'Электрондық пошта' },
  password: { en: 'Password', kk: 'Құпия сөз' },
  username: { en: 'Wizard Name', kk: 'Сиқыршы есімі' },
  noAccount: { en: "Don't have an account?", kk: 'Тіркелмегенсіз бе?' },
  haveAccount: { en: 'Already have an account?', kk: 'Тіркелгенсіз бе?' },
  
  // Dashboard
  welcome: { en: 'Welcome back,', kk: 'Қош келдіңіз,' },
  mana: { en: 'Mana', kk: 'Мана' },
  xp: { en: 'XP', kk: 'Тәжірибе' },
  coins: { en: 'Coins', kk: 'Теңге' },
  currentWorld: { en: 'Current World', kk: 'Қазіргі Әлем' },
  locked: { en: 'Locked', kk: 'Құлыпталған' },
  unlockAt: { en: 'Unlocks at', kk: 'Ашылуы' },
  
  // Quest
  question: { en: 'Question', kk: 'Сұрақ' },
  submit: { en: 'Cast Spell', kk: 'Сиқыр жасау' },
  correct: { en: 'Correct!', kk: 'Дұрыс!' },
  incorrect: { en: 'Not quite...', kk: 'Қате...' },
  hint: { en: 'Get Hint', kk: 'Көмек алу' },
  questComplete: { en: 'Quest Complete!', kk: 'Квест аяқталды!' },
  levelUp: { en: 'Level Up!', kk: 'Деңгей көтерілді!' },
  continue: { en: 'Continue', kk: 'Жалғастыру' },

  // Profile
  profile: { en: 'Profile', kk: 'Профиль' },
  stats: { en: 'Stats', kk: 'Статистика' },
  logout: { en: 'Logout', kk: 'Шығу' },
  language: { en: 'Language', kk: 'Тіл' },
  learningAnalysis: { en: 'Learning Analysis', kk: 'Оқу анализі' },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app_language');
    return (saved as Language) || 'en';
  });

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('app_language', lang);
  };

  const t = (key: string) => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
