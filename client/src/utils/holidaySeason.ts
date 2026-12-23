/**
 * Seasonal holiday detection and festive copy helpers.
 * Automatically active for everyone from Dec 23 through Jan 1 (inclusive),
 * rolling cleanly across year boundaries (e.g. Dec 2026 -> Jan 2027).
 *
 * Optional URL override for testing/previewing outside the season:
 *   ?holiday=1 | ?holiday=eve | ?holiday=christmas | ?holiday=between | ?holiday=nye | ?holiday=newyear | ?holiday=off
 */

export type HolidayPhase = 'off' | 'eve' | 'christmas' | 'between' | 'nye' | 'newyear';

export interface HolidaySeasonInfo {
  isActive: boolean;
  phase: HolidayPhase;
  /** Shared across Dec 23-31 of year Y and Jan 1 of year Y+1, e.g. "2026-2027". */
  seasonKey: string;
  /** Target upcoming/current New Year number (e.g. 2027). */
  newYearNumber: number;
  badgeLabel: string;
  heroGreeting: string;
  heroSubline: string;
  footerWish: string;
}

function getQueryOverride(): HolidayPhase | null {
  if (typeof window === 'undefined') return null;
  try {
    const param = new URLSearchParams(window.location.search).get('holiday')?.toLowerCase();
    if (!param) return null;
    if (param === 'off' || param === '0' || param === 'false') return 'off';
    if (param === 'eve') return 'eve';
    if (param === 'christmas' || param === 'xmas' || param === '1' || param === 'true') return 'christmas';
    if (param === 'between') return 'between';
    if (param === 'nye' || param === 'silvester') return 'nye';
    if (param === 'newyear' || param === 'neujahr') return 'newyear';
  } catch {
    // ignore URL parsing errors
  }
  return null;
}

export function detectHolidayPhase(now: Date = new Date()): HolidayPhase {
  const month = now.getMonth(); // 0 = Jan, 11 = Dec
  const day = now.getDate();

  if (month === 11) {
    if (day === 23 || day === 24) return 'eve';
    if (day === 25 || day === 26) return 'christmas';
    if (day >= 27 && day <= 30) return 'between';
    if (day === 31) return 'nye';
  }
  if (month === 0 && day === 1) {
    return 'newyear';
  }
  return 'off';
}

export function getHolidaySeasonInfo(now: Date = new Date()): HolidaySeasonInfo {
  const override = getQueryOverride();
  const detectedPhase = detectHolidayPhase(now);
  const phase = override ?? detectedPhase;
  const isActive = phase !== 'off';

  const year = now.getFullYear();
  const month = now.getMonth();
  const startYear = month === 0 ? year - 1 : year;
  const newYearNumber = startYear + 1;
  const seasonKey = `${startYear}-${newYearNumber}`;

  const daysToNewYear =
    month === 11 ? Math.max(1, 32 - now.getDate()) : 0;

  switch (phase) {
    case 'eve': {
      const isHeiligabend = now.getMonth() === 11 && now.getDate() === 24;
      return {
        isActive,
        phase,
        seasonKey,
        newYearNumber,
        badgeLabel: isHeiligabend ? 'Frohen Heiligabend' : 'Weihnachts-Edition',
        heroGreeting: isHeiligabend ? 'Frohen Heiligabend' : 'Frohe Festtage',
        heroSubline: isHeiligabend
          ? 'Heute darf auch mal der Plätzchenteller neben den Übungsaufgaben stehen.'
          : `Noch ${daysToNewYear} Tage bis ${newYearNumber} · Gemütliches Lernen im Schneegestöber.`,
        footerWish: 'Frohe Weihnachten & besinnliche Feiertage',
      };
    }
    case 'christmas':
      return {
        isActive,
        phase,
        seasonKey,
        newYearNumber,
        badgeLabel: 'Frohe Weihnachten',
        heroGreeting: 'Frohe Weihnachten',
        heroSubline: `Entspannte Feiertage & noch ${daysToNewYear} Tage bis ${newYearNumber}.`,
        footerWish: `Frohe Weihnachten & guten Rutsch ins Jahr ${newYearNumber}`,
      };
    case 'between':
      return {
        isActive,
        phase,
        seasonKey,
        newYearNumber,
        badgeLabel: `Countdown ${newYearNumber}`,
        heroGreeting: 'Schöne Wintertage',
        heroSubline: `Zwischen den Jahren · Noch ${daysToNewYear} Tage bis Neujahr ${newYearNumber}.`,
        footerWish: `Gemütliche Wintertage & guten Rutsch nach ${newYearNumber}`,
      };
    case 'nye':
      return {
        isActive,
        phase,
        seasonKey,
        newYearNumber,
        badgeLabel: `Silvester · Bye ${startYear}`,
        heroGreeting: `Guten Rutsch nach ${newYearNumber}`,
        heroSubline: 'Der letzte Tag des Jahres! Noch ein paar Aufgaben vor dem Feuerwerk?',
        footerWish: `Guten Rutsch & ein erfolgreiches Jahr ${newYearNumber}`,
      };
    case 'newyear':
      return {
        isActive,
        phase,
        seasonKey,
        newYearNumber,
        badgeLabel: `Frohes Neues ${newYearNumber}`,
        heroGreeting: `Frohes neues Jahr ${newYearNumber}`,
        heroSubline: `Neues Jahr, neue Bestzeiten – auf ein starkes Semester ${newYearNumber}!`,
        footerWish: `Frohes neues Jahr ${newYearNumber} & viel Erfolg bei den Klausuren`,
      };
    default:
      return {
        isActive: false,
        phase: 'off',
        seasonKey,
        newYearNumber,
        badgeLabel: 'Winter-Edition',
        heroGreeting: 'Willkommen',
        heroSubline: '',
        footerWish: '',
      };
  }
}
