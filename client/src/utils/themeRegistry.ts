import type { HolidaySeasonInfo } from './holidaySeason';

export type ThemeId = 'dark' | 'light' | 'plants' | 'coffee' | 'ocean' | 'christmas';

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  base: 'dark' | 'light';
  extraClass?: string;
  swatch: string;
  accentSwatch: string;
  seasonal?: boolean;
}

export const THEME_OPTIONS: ThemeMeta[] = [
  {
    id: 'christmas',
    label: 'Winter & Fest',
    base: 'dark',
    extraClass: 'theme-christmas',
    swatch: '#0b1b2e',
    accentSwatch: '#e11d48',
    seasonal: true,
  },
  {
    id: 'dark',
    label: 'Dark',
    base: 'dark',
    swatch: '#111114',
    accentSwatch: '#8b5cf6',
  },
  {
    id: 'light',
    label: 'Light',
    base: 'light',
    swatch: '#f4f6f9',
    accentSwatch: '#6d28d9',
  },
  {
    id: 'plants',
    label: 'Plants',
    base: 'light',
    extraClass: 'theme-plants',
    swatch: '#d9e7d8',
    accentSwatch: '#15803d',
  },
  {
    id: 'coffee',
    label: 'Coffee',
    base: 'light',
    extraClass: 'theme-coffee',
    swatch: '#e8dac8',
    accentSwatch: '#9a3412',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    base: 'dark',
    extraClass: 'theme-ocean',
    swatch: '#0c1729',
    accentSwatch: '#0ea5e9',
  },
];

const EXTRA_CLASSES = ['theme-plants', 'theme-coffee', 'theme-ocean', 'theme-christmas'];
const REGULAR_THEMES: ThemeId[] = ['dark', 'light', 'plants', 'coffee', 'ocean'];

export function getSystemBaseTheme(): ThemeId {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return !window.matchMedia('(prefers-color-scheme: dark)').matches ? 'light' : 'dark';
  }
  return 'dark';
}

export function getSavedRegularTheme(): ThemeId {
  try {
    const saved = localStorage.getItem('theme') as ThemeId | null;
    if (saved && REGULAR_THEMES.includes(saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return getSystemBaseTheme();
}

export function resolveInitialTheme(holidayInfo: HolidaySeasonInfo): ThemeId {
  if (holidayInfo.isActive) {
    try {
      const overrideKey = `holiday_theme_override_${holidayInfo.seasonKey}`;
      if (localStorage.getItem(overrideKey) !== '1') {
        return 'christmas';
      }
    } catch {
      return 'christmas';
    }
  }
  return getSavedRegularTheme();
}

export function applyThemeToDocument(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const opt = THEME_OPTIONS.find((t) => t.id === themeId) || THEME_OPTIONS[1];
  root.classList.remove('dark', 'light', ...EXTRA_CLASSES);
  root.classList.add(opt.base);
  if (opt.extraClass) {
    root.classList.add(opt.extraClass);
  }
}
