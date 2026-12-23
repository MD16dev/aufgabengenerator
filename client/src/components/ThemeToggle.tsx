import React, { useEffect, useState, useRef } from 'react';
import {
  Sun,
  Moon,
  Leaf,
  Coffee,
  Waves,
  Snowflake,
  Check,
  Palette,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { THEME_OPTIONS, type ThemeId } from '../utils/themeRegistry';

function renderThemeIcon(id: ThemeId): React.ReactNode {
  switch (id) {
    case 'christmas':
      return <Snowflake className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />;
    case 'dark':
      return <Moon className="w-3.5 h-3.5 text-violet-400" aria-hidden="true" />;
    case 'light':
      return <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />;
    case 'plants':
      return <Leaf className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />;
    case 'coffee':
      return <Coffee className="w-3.5 h-3.5 text-amber-800" aria-hidden="true" />;
    case 'ocean':
      return <Waves className="w-3.5 h-3.5 text-sky-400" aria-hidden="true" />;
  }
}

export const ThemeToggle: React.FC = () => {
  const {
    theme,
    setTheme,
    isChristmasActive,
    holidayInfo,
    snowPaused,
    toggleSnowPaused,
    lightsEnabled,
    toggleLightsEnabled,
  } = useTheme();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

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

  const visibleThemes = THEME_OPTIONS.filter(
    (opt) => !opt.seasonal || holidayInfo.isActive || theme === opt.id,
  );
  const current = THEME_OPTIONS.find((t) => t.id === theme) || THEME_OPTIONS[1];

  const handleSelect = (id: ThemeId) => {
    setTheme(id);
    setOpen(false);
  };

  return (
    <div className="flex items-center gap-1.5" ref={containerRef}>
      {isChristmasActive && (
        <button
          type="button"
          onClick={toggleSnowPaused}
          className="h-9 px-2 bg-theme-card hover:bg-[var(--card-hover)] border border-theme-border hover:border-sky-400/40 rounded-lg text-theme-secondary hover:text-theme-primary transition-colors cursor-pointer flex items-center gap-1 text-xs font-medium"
          aria-label={snowPaused ? 'Schneefall starten' : 'Schneefall pausieren'}
          title={snowPaused ? 'Schneefall fortsetzen' : 'Schneefall pausieren'}
          id="snow-motion-toggle-btn"
        >
          <Snowflake className="w-3.5 h-3.5 text-sky-300" aria-hidden="true" />
          {snowPaused ? (
            <Play className="w-3 h-3 text-theme-muted" aria-hidden="true" />
          ) : (
            <Pause className="w-3 h-3 text-theme-muted" aria-hidden="true" />
          )}
        </button>
      )}

      <div className="relative">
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
          {renderThemeIcon(current.id)}
          <Palette className="w-3.5 h-3.5 text-theme-muted hidden sm:block" aria-hidden="true" />
        </button>

        {open && (
          <div
            role="listbox"
            aria-label="Design-Themes"
            className="absolute right-0 mt-2 w-52 glass-panel rounded-xl p-1.5 z-50 animate-scaleIn"
          >
            <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-theme-muted">
              Theme wählen
            </div>
            {visibleThemes.map((opt) => {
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
                    {opt.seasonal && (
                      <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-200 text-[9px] font-bold uppercase tracking-wide">
                        Fest
                      </span>
                    )}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-theme-accent" aria-hidden="true" />}
                </button>
              );
            })}

            {isChristmasActive && (
              <div className="mt-1.5 pt-1.5 border-t border-theme-border space-y-1">
                <div className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-theme-muted flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300" aria-hidden="true" />
                  <span>Winter-Effekte</span>
                </div>
                <button
                  type="button"
                  onClick={toggleSnowPaused}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-theme-secondary hover:bg-theme-card hover:text-theme-primary transition-colors cursor-pointer"
                >
                  <span>Schneefall</span>
                  <span className="text-[11px] font-semibold text-theme-primary">
                    {snowPaused ? 'Pausiert' : 'Aktiv'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={toggleLightsEnabled}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-theme-secondary hover:bg-theme-card hover:text-theme-primary transition-colors cursor-pointer"
                >
                  <span>Tannengirlande</span>
                  <span className="text-[11px] font-semibold text-theme-primary">
                    {lightsEnabled ? 'An' : 'Aus'}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ThemeToggle;
