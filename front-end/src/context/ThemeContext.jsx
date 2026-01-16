import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState('system');
    const [isDark, setIsDark] = useState(false);

    useEffect(() => {
        // Check for stored theme
        const storedTheme = localStorage.getItem('theme') || 'system';
        setTheme(storedTheme);

        // Apply theme
        applyTheme(storedTheme);
    }, []);

    const applyTheme = (newTheme) => {
        let dark = false;

        if (newTheme === 'dark') {
            dark = true;
        } else if (newTheme === 'system') {
            dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        }

        setIsDark(dark);

        if (dark) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    };

    const toggleTheme = () => {
        const themes = ['light', 'dark', 'system'];
        const currentIndex = themes.indexOf(theme);
        const newTheme = themes[(currentIndex + 1) % themes.length];

        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        applyTheme(newTheme);
    };

    const setThemeMode = (newTheme) => {
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        applyTheme(newTheme);
    };

    return (
        <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setThemeMode }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
