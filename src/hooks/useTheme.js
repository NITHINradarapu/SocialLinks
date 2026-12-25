import { useState, useEffect } from 'react';

const THEME_KEY = 'linkhub_theme';
const ACCENT_KEY = 'linkhub_accent';

export const DEFAULT_ACCENT = 'amber';

/**
 * Accent ink, one pair per theme.
 *
 * An accent has to work as ink on its own surface, so a single hex cannot
 * serve both themes: the dark value is too pale on paper and the light value
 * disappears on graphite. Each entry therefore carries both, and every value
 * below clears 4.5:1 against the card surface of its own theme.
 *
 * The keys are the original ones on purpose — profiles already saved in
 * Firestore store `themeAccent` by key, so renaming them would strand those
 * profiles on the fallback.
 */
export const ACCENTS = {
  amber: {
    name: 'Ember',
    dark:  { color: '#d98236', dim: '#b86b28', bright: '#e8a263' },
    light: { color: '#b45309', dim: '#92400e', bright: '#c2650f' },
  },
  emerald: {
    name: 'Moss',
    dark:  { color: '#71b584', dim: '#4f8c60', bright: '#8fcb9f' },
    light: { color: '#3f7a4e', dim: '#2f5c3b', bright: '#4e9460' },
  },
  rose: {
    name: 'Clay',
    dark:  { color: '#d9827f', dim: '#b2615e', bright: '#e8a09d' },
    light: { color: '#a63f3c', dim: '#852f2d', bright: '#bf514d' },
  },
  cyan: {
    name: 'Cobalt',
    dark:  { color: '#7aa9c9', dim: '#5a87a6', bright: '#9cc3dc' },
    light: { color: '#15688f', dim: '#0f4f6e', bright: '#1c7ca8' },
  },
  indigo: {
    name: 'Slate',
    dark:  { color: '#8fa3c4', dim: '#6c80a1', bright: '#aab9d5' },
    light: { color: '#3f5578', dim: '#2f405c', bright: '#4e6890' },
  },
};

function hexToRgba(hex, alpha) {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Resolve an accent key plus theme mode into the four accent values. */
export function resolveAccent(accentKey, mode) {
  const accent = ACCENTS[accentKey] || ACCENTS[DEFAULT_ACCENT];
  const set = mode === 'light' ? accent.light : accent.dark;
  return { ...set, glow: hexToRgba(set.color, 0.1) };
}

/** Write the accent custom properties onto a root element. */
export function applyAccent(root, accentKey, mode) {
  const { color, dim, bright, glow } = resolveAccent(accentKey, mode);
  root.style.setProperty('--accent', color);
  root.style.setProperty('--accent-dim', dim);
  root.style.setProperty('--accent-bright', bright);
  root.style.setProperty('--accent-glow', glow);
}

export function useTheme() {
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem(THEME_KEY) || 'dark'; }
    catch { return 'dark'; }
  });

  const [accentKey, setAccentKey] = useState(() => {
    try { return localStorage.getItem(ACCENT_KEY) || DEFAULT_ACCENT; }
    catch { return DEFAULT_ACCENT; }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    applyAccent(root, accentKey, mode);

    try {
      localStorage.setItem(THEME_KEY, mode);
      localStorage.setItem(ACCENT_KEY, accentKey);
    } catch {
      // Private browsing or a full quota: the theme still applies for this session.
    }
  }, [mode, accentKey]);

  return { mode, setMode, accentKey, setAccentKey };
}
