import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState } from 'react';
import { colours } from '@/constants/theme';

type Theme = {
  dark: boolean;
  colours: {
    background: string;
    card: string;
    textPrimary: string;
    textSecondary: string;
    border: string;
    inputBackground: string;
    primary: string;
    accent: string;
    danger: string;
    success: string;
  };
};

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
};

const lightTheme: Theme = {
  dark: false,
  colours: {
    background: colours.backgroundLight,
    card: colours.cardLight,
    textPrimary: colours.textPrimaryLight,
    textSecondary: colours.textSecondaryLight,
    border: colours.borderLight,
    inputBackground: colours.inputBackgroundLight,
    primary: colours.primary,
    accent: colours.accent,
    danger: colours.danger,
    success: colours.success,
  },
};

const darkTheme: Theme = {
  dark: true,
  colours: {
    background: colours.backgroundDark,
    card: colours.cardDark,
    textPrimary: colours.textPrimaryDark,
    textSecondary: colours.textSecondaryDark,
    border: colours.borderDark,
    inputBackground: colours.inputBackgroundDark,
    primary: colours.primary,
    accent: colours.accent,
    danger: colours.danger,
    success: colours.success,
  },
};

export const ThemeContext = createContext<ThemeContextType>({
  theme: lightTheme,
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('theme');
      if (saved === 'dark') setDark(true);
    })();
  }, []);

  const toggleTheme = async () => {
    const next = !dark;
    setDark(next);
    await AsyncStorage.setItem('theme', next ? 'dark' : 'light');
  };

  return (
    <ThemeContext.Provider value={{ theme: dark ? darkTheme : lightTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}