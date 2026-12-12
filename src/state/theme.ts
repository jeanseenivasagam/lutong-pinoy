import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';

/** Also read by the inline script in index.html, which applies the theme before first paint. */
export const THEME_STORAGE_KEY = 'lutong-pinoy-theme';

const THEME_COLORS: Record<Theme, string> = { light: '#C84B16', dark: '#1A1310' };
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<() => void>();

function storedTheme(): Theme | null {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function resolveTheme(): Theme {
  return storedTheme() ?? (systemDark.matches ? 'dark' : 'light');
}

let current: Theme = resolveTheme();

function applyTheme(theme: Theme) {
  current = theme;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  listeners.forEach((notify) => notify());
}

applyTheme(current);

// `storage` fires in every other same-origin document, so the showcase page, the app inside
// its iframe, and any other open tab all switch together. A null key means storage was cleared.
window.addEventListener('storage', (e) => {
  if (e.key === THEME_STORAGE_KEY || e.key === null) applyTheme(resolveTheme());
});

// Follow the system setting until the visitor makes an explicit choice.
systemDark.addEventListener('change', () => applyTheme(resolveTheme()));

export function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage unavailable: the choice still applies to this page
  }
  applyTheme(theme);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, () => current);
}
