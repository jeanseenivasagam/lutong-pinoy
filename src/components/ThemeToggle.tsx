import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { setTheme, useTheme } from '../state/theme';

export const ThemeToggle: React.FC = () => {
  const isDark = useTheme() === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="theme-toggle"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
    >
      <span className="theme-toggle__thumb" aria-hidden="true" />
      <Sun size={14} aria-hidden="true" className="theme-toggle__icon" />
      <Moon size={14} aria-hidden="true" className="theme-toggle__icon" />
    </button>
  );
};
