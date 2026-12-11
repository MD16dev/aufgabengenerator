import React, { useEffect, useState, useRef } from 'react';
import { Sun, Moon, Leaf, Coffee, Waves, Check, Palette } from 'lucide-react';

export type ThemeId = 'dark' | 'light' | 'plants' | 'coffee' | 'ocean';

interface ThemeOption {
  id: ThemeId;
  label: string;
  base: 'dark' | 'light';
  extraClass?: string;
  swatch: string;
  accentSwatch: string;
  icon: React.ReactNode;
}

const THEMES: ThemeOption[] = [
  {
    id: 'dark',
    label: 'Dark',
    base: 'dark',
    swatch: '#111114',
    accentSwatch: '#8b5cf6',
    icon: <Moon className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />,
  },
  {
    id: 'light',
    label: 'Light',
    base: 'light',
    swatch: '#f4f6f9',
    accentSwatch: '#6d28d9',
    icon: <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />,
  },
  {
    id: 'plants',
    label: 'Plants',
    base: 'light',
    extraClass: 'theme-plants',
    swatch: '#d9e7d8',
    accentSwatch: '#15803d',
    icon: <Leaf className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />,
  },
  {
    id: 'coffee',
    label: 'Coffee',
    base: 'light',
    extraClass: 'theme-coffee',
    swatch: '#e8dac8',
    accentSwatch: '#9a3412',
    icon: <Coffee className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />,
  },
  {
    id: 'ocean',
    label: 'Ocean',
    base: 'dark',
    extraClass: 'theme-ocean',
    swatch: '#0c1729',
    accentSwatch: '#0ea5e9',
    icon: <Waves className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />,
  },
];

const EXTRA_CLASSES = ['theme-plants', 'theme-coffee', 'theme-ocean'];

function applyThemeToDocument(themeId: ThemeId) {
  const root = document.documentElement;
  const opt = THEMES.find((t) => t.id === themeId) || THEMES[0];
  root.classList.remove('dark', 'light', ...EXTRA_CLASSES);
  root.classList.add(opt.base);
  if (opt.extraClass) {
    root.classList.add(opt.extraClass);
  }
}

export const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('theme') as ThemeId | null;
    if (saved && THEMES.some((t) => t.id === saved)) {
      return saved;
    }
    return window.matchMedia && !window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'light'
      : 'dark';
  });
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  // Respect OS color-scheme changes when the user hasn't picked a manual theme
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('theme')) {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const current = THEMES.find((t) => t.id === theme) || THEMES[0];

  const handleSelect = (id: ThemeId) => {
    setTheme(id);
    localStorage.setItem('theme', id);
    setOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-9 px-2.5 bg-theme-card hover:bg-[var(--card-hover)] border border-theme-border hover:border-violet-500/30 rounded-lg text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-medium"
        aria-label="Theme auswählen"
        aria-expanded={open}
        aria-haspopup="listbox"
        title={`Theme: ${current.label}`}
        id="theme-toggle-btn"
      >
        {current.icon}
        <Palette className="w-3.5 h-3.5 text-theme-muted hidden sm:block" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Design-Themes"
          className="absolute right-0 mt-2 w-44 glass-panel rounded-xl p-1.5 z-50 animate-scaleIn"
        >
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-theme-muted">
            Theme wählen
          </div>
          {THEMES.map((opt) => {
            const isSelected = opt.id === theme;
            return (
              <button
                key={opt.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.id)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-theme-card text-theme-primary font-semibold'
                    : 'text-theme-secondary hover:bg-theme-card hover:text-theme-primary'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded-full border border-theme-border flex items-center justify-center shrink-0"
                    style={{ backgroundColor: opt.swatch }}
                    aria-hidden="true"
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: opt.accentSwatch }}
                    />
                  </span>
                  <span>{opt.label}</span>
                </span>
                {isSelected && <Check className="w-3.5 h-3.5 text-theme-accent" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;
