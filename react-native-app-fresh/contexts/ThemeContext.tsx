import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme as baseTheme } from '../constants/theme';

type Theme = typeof baseTheme & {
    isDark: boolean;
};

// Define Light Theme (Default, derived from baseTheme which is already light/fresh)
const lightTheme: Theme = {
    ...baseTheme,
    isDark: false,
    colors: {
        ...baseTheme.colors,
        background: '#F8FAFC', // Slate 50
        surface: '#FFFFFF',
        text: {
            ...baseTheme.colors.text,
            primary: '#0F172A',
            secondary: '#475569',
        }
    }
};

// Define Dark Theme mapping
const darkTheme: Theme = {
    ...baseTheme,
    isDark: true,
    colors: {
        ...baseTheme.colors,
        background: '#0F172A', // Slate 900
        surface: '#1E293B', // Slate 800
        surfaceHighlight: '#334155', // Slate 700
        text: {
            ...baseTheme.colors.text,
            primary: '#F8FAFC', // Slate 50
            secondary: '#CBD5E1', // Slate 300
            tertiary: '#94A3B8', // Slate 400
            inverse: '#0F172A',
        },
        border: '#334155',
    }
};

interface ThemeContextType {
    theme: Theme;
    isDark: boolean;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
    theme: lightTheme,
    isDark: false,
    toggleTheme: () => { },
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const saved = await AsyncStorage.getItem('THEME_MODE');
            if (saved === 'dark') {
                setIsDark(true);
            }
        } catch (e) {
            console.warn('Failed to load theme preference');
        }
    };

    const toggleTheme = async () => {
        const newVal = !isDark;
        setIsDark(newVal);
        try {
            await AsyncStorage.setItem('THEME_MODE', newVal ? 'dark' : 'light');
        } catch (e) {
            console.warn('Failed to save theme preference');
        }
    };

    const activeTheme = isDark ? darkTheme : lightTheme;

    return (
        <ThemeContext.Provider value={{ theme: activeTheme, isDark, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
