import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  DEFAULT_APPEARANCE,
  APPEARANCE_STORAGE_KEY,
  PRIMARY_COLORS,
  FONT_SIZES,
} from '../constants/cycle.js';
import { shadeColor } from '../utils/colors.js';

const ThemeContext = createContext();

function loadAppearance() {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE };
    const parsed = JSON.parse(raw);
    return {
      theme: parsed.theme || null,
      primaryColor:
        PRIMARY_COLORS.some((c) => c.value === parsed.primaryColor)
          ? parsed.primaryColor
          : DEFAULT_APPEARANCE.primaryColor,
      fontSize: FONT_SIZES.some((f) => f.id === parsed.fontSize)
        ? parsed.fontSize
        : DEFAULT_APPEARANCE.fontSize,
    };
  } catch {
    return { ...DEFAULT_APPEARANCE };
  }
}

function systemPrefersDark() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

/**
 * Contexte d'apparence : thème (clair/sombre), couleur principale, taille de
 * police. Persisté dans localStorage (clé mycycle_appearance) et appliqué sur
 * <html> : data-theme, --primary-color/--primary-dark, data-font-size.
 */
export function ThemeProvider({ children }) {
  const [appearance, setAppearance] = useState(loadAppearance);

  // Thème effectif (null = suivre la préférence système)
  const theme = appearance.theme || (systemPrefersDark() ? 'dark' : 'light');

  // Appliquer l'apparence au document + persister
  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-font-size', appearance.fontSize);
    root.style.setProperty('--primary-color', appearance.primaryColor);
    root.style.setProperty('--primary-dark', shadeColor(appearance.primaryColor, -12));
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(appearance));
  }, [theme, appearance]);

  // Écouter les changements de préférence système (si thème = auto)
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (!appearance.theme) {
        setAppearance((prev) => ({ ...prev, theme: null }));
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [appearance.theme]);

  const setTheme = useCallback((t) => {
    setAppearance((prev) => ({ ...prev, theme: t }));
  }, []);

  const toggleTheme = useCallback(() => {
    setAppearance((prev) => ({
      ...prev,
      theme: (prev.theme || (systemPrefersDark() ? 'dark' : 'light')) === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const setPrimaryColor = useCallback((color) => {
    setAppearance((prev) => ({ ...prev, primaryColor: color }));
  }, []);

  const setFontSize = useCallback((fontSize) => {
    setAppearance((prev) => ({ ...prev, fontSize }));
  }, []);

  const value = {
    theme,
    isDark: theme === 'dark',
    toggleTheme,
    setTheme,
    primaryColor: appearance.primaryColor,
    setPrimaryColor,
    fontSize: appearance.fontSize,
    setFontSize,
    colors: PRIMARY_COLORS,
    fontSizes: FONT_SIZES,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

/** Hook pour accéder à l'apparence (thème, couleur, police). */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme doit être utilisé dans ThemeProvider');
  }
  return context;
}
