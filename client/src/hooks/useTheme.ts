import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  createElement,
  type ReactNode,
} from 'react';
import { getHolidaySeasonInfo, type HolidaySeasonInfo } from '../utils/holidaySeason';
import {
  applyThemeToDocument,
  resolveInitialTheme,
  type ThemeId,
} from '../utils/themeRegistry';

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (id: ThemeId) => void;
  isChristmasActive: boolean;
  holidayInfo: HolidaySeasonInfo;
  snowPaused: boolean;
  toggleSnowPaused: () => void;
  lightsEnabled: boolean;
  toggleLightsEnabled: () => void;
  sleighFlightId: number;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function useThemeState(): ThemeContextValue {
  const holidayInfo = useMemo(() => getHolidaySeasonInfo(), []);
  const [theme, setThemeState] = useState<ThemeId>(() => resolveInitialTheme(holidayInfo));
  const [snowPaused, setSnowPaused] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('christmas_snow_paused');
      if (stored !== null) return stored === '1';
      if (typeof window !== 'undefined' && window.matchMedia) {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
    } catch {
      // ignore
    }
    return false;
  });
  const [lightsEnabled, setLightsEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('christmas_lights_off') !== '1';
    } catch {
      return true;
    }
  });
  const [sleighFlightId, setSleighFlightId] = useState(0);

  const isChristmasActive = theme === 'christmas';

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.snowPaused = snowPaused ? 'true' : 'false';
  }, [snowPaused]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (!holidayInfo.isActive && !localStorage.getItem('theme')) {
        setThemeState(e.matches ? 'dark' : 'light');
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [holidayInfo.isActive]);

  const setTheme = useCallback(
    (id: ThemeId) => {
      setThemeState(id);
      try {
        const overrideKey = `holiday_theme_override_${holidayInfo.seasonKey}`;
        if (id === 'christmas') {
          localStorage.removeItem(overrideKey);
        } else {
          localStorage.setItem('theme', id);
          if (holidayInfo.isActive) {
            localStorage.setItem(overrideKey, '1');
          }
        }
      } catch {
        // ignore storage errors
      }
    },
    [holidayInfo.isActive, holidayInfo.seasonKey],
  );

  const toggleSnowPaused = useCallback(() => {
    setSnowPaused((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('christmas_snow_paused', next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleLightsEnabled = useCallback(() => {
    setLightsEnabled((prev) => {
      const next = !prev;
      try {
        if (next) localStorage.removeItem('christmas_lights_off');
        else localStorage.setItem('christmas_lights_off', '1');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // Occasional silent ambient Santa sleigh gliding across the winter sky
  useEffect(() => {
    if (!isChristmasActive || snowPaused) return;
    const firstPass = window.setTimeout(() => {
      setSleighFlightId((n) => n + 1);
    }, 60_000);
    const repeat = window.setInterval(() => {
      setSleighFlightId((n) => n + 1);
    }, 240_000);
    return () => {
      window.clearTimeout(firstPass);
      window.clearInterval(repeat);
    };
  }, [isChristmasActive, snowPaused]);

  return {
    theme,
    setTheme,
    isChristmasActive,
    holidayInfo,
    snowPaused,
    toggleSnowPaused,
    lightsEnabled,
    toggleLightsEnabled,
    sleighFlightId,
  };
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const value = useThemeState();
  return createElement(ThemeContext.Provider, { value }, children);
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return ctx;
}
