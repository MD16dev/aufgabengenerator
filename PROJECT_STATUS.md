# Projekt-Status & KI-Handoff-Protokoll

Diese Datei dient als Synchronisationspunkt zwischen Entwicklern und KI-Agenten. Sie dokumentiert den aktuellen Entwicklungsstand, offene Tasks und technische Blocker.

---

## 1. Aktueller Gesamtstatus
* **Letztes Update:** 23. Dezember 2026
* **Aktiver Branch:** `main`
* **Datenbank-Status:** SQLite lokal eingerichtet (`dev.db`), alle Migrationen angewendet, 180 BUS-Fragen via `server/prisma/seed.ts` geseeded.

---

## 2. Letztes Handoff-Protokoll
*(Dieses Protokoll wird von der KI am Ende jeder Session aktualisiert)*

* **Ausführender Agent / Entwickler:** Antigravity
* **Was wurde erledigt (Session 23.12.2026 – Saisonales Schnee- & Weihnachtstheme inkl. Easter Eggs):**
  - [x] **Automatisches Saison-Theme (`Winter & Fest`, 23. Dez – 1. Jan):** Automatisch für alle Nutzer aktiv (inkl. Jahreswechsel-Erkennung `2026-2027` in `client/src/utils/holidaySeason.ts` & `client/src/utils/themeRegistry.ts`), ohne die reguläre Nutzer-Theme-Auswahl für die Zeit ab 2. Januar zu überschreiben; optionaler Preview-Override via `?holiday=eve|christmas|between|nye|newyear|off`.
  - [x] **Schnee- & Weihnachts-Design (`client/src/styles/christmas.css`):** Winter-Nacht-Palette mit Polarlicht-Glow, Frostglas-Karten, Tannengrün, Beerenrot & Kerzengold auf Basis der `dark`-Klasse (volle Kompatibilität mit allen bestehenden Generatoren, SVGs & KaTeX), rein Compositor-animiert (`transform`/`opacity`), mit `@media (prefers-reduced-motion: no-preference)`, WCAG-2.2.2-Schnee-Pause-Schalter im Header und Forced-Colors-Fallback.
  - [x] **Winter-Backdrop & Weihnachtsdetails (`ChristmasBackdrop.tsx`, `ChristmasExtras.tsx`, `useTheme.ts`):** Mehrschichtiger Schneefall, Polarlicht & Winterlandschaft mit Tannen, beleuchteter Hütte und gelegentlich vorbeigleitendem Weihnachtsschlitten mit Rudolph, Weihnachtsmütze am Logo, üppige Tannenzweig-Girlande mit warmen Lichtern, Schleifen & Kugeln unter dem Header, Stechpalmen-/Tannenzweig-Ecken & goldene Lichtfunken auf der Startseite sowie saisonale Grüße auf Startseite und im Footer.
  - [x] **Verifikation:** `npm run build --workspace=client` & `npm run lint --workspace=client` (0 Errors, 0 Warnings) sowie 10/10 Datums-Grenzprüfungen (22.12.–02.01.) erfolgreich.
* **Was wurde erledigt (Session 23.12.2026 – Neues Modul BuK: Berechenbarkeit und Komplexität nach Prof. Martin Hoefer):**
  - [x] **Neues Modul BuK (3. Semester, Branch `feat/buk-module`):** Fokus auf Materialien, Übungsblätter (1–8), Skript v8, VL 0–18, Minitest 1 und Altklausuren/Präsenzübungen (WS 23/24, WS 24/25, WS 25/26 u. a.) von **Prof. Martin Hoefer**.
  - [x] **8 Beweisaufgabensammlungen (162 fokussierte Einzelaufgaben) + Wissens- & Standardbeweis-Generator (87 Karten: 61 Definitionen/Sätze + 26 Standardbeweise für Klausurtyp A):** Alle unter `server/src/services/buk/` registriert (`buk_knowledge`, `buk_proof_rice`, `buk_proof_reductions`, `buk_proof_tm_ram`, `buk_proof_loop_while`, `buk_proof_pcp`, `buk_proof_np_membership`, `buk_proof_np_reductions`, `buk_proof_classification`). Im UI schlicht als **Originalaufgabe** vs. **Neu generiert** filterbar; in der LaTeX-PDF ohne Quellenangaben.
  - [x] **Spezialisierte Frontend-Runner & Rendering-Fixes:** `BukProofRunner.tsx` (Quellen-Filter, Aufgaben-Übersicht, gerahmte Klausur-Problemboxen `Eingabe`/`Frage`, direkt ausfüllbare Klassifikationstabellen, mehrzeilige Codeblöcke in Aufgaben & Lösungen, gestufte Hinweise, Klausur-Fallen, Selbstbewertung + Tastenkürzel), `BukKnowledgeRunner.tsx` (Themen-, Typ- [`Definitionen & Sätze` vs. `Standardbeweise`] & Quellen-Filter + Deck-Übersicht) sowie gefixter Inline-Parser in `MathRenderer.tsx` (kein invertiertes Fett/Kursiv mehr über `$...$`- oder `` `...` ``-Grenzen).
  - [x] **10 BuK-Wiki-Artikel (`client/src/data/wiki/bukWiki*.ts`):** Kompakte Theorie, Definitionen, Kochrezepte (4-Schritte-Rice, VL-10-Wachstumslemma, Cook-Levin Phasen A–C, 5-Schritte-NP-Reduktionen, Reduktionsketten-Tabellen, Approximation) mit Direkt-Buttons zu den passenden Übungssammlungen.
  - [x] **Integration in Prüfungsmodus, LaTeX-PDF-Export & Bestenliste (ohne Duelle):** BuK in `examService.ts`, `examController.ts`, `examPdfService.ts` (aufgeräumtes RWTH-Klausur-Layout mit `\fbox`-Problemboxen, sauberer Markdown-zu-LaTeX-Konvertierung für Listen, Kursivschrift, Codeblöcke und breite Klassifikationstabellen), `ExamPage.tsx` (Selbstbewertung + interaktive Tabellen), `ExamLeaderboardPage.tsx`, `LeaderboardPage.tsx` (auf Elo-Tab ausgeblendet) und `scoreController.ts` verdrahtet.
  - [x] **Verifikation:** Alle 249 BuK-Aufgaben/Karten (162 Beweise + 87 Wissenskarten) kompilieren fehlerfrei per `pdflatex`; `buk.test.ts` + `registry.smoke.test.ts` (114/114 Pass) sowie Client-Build & Lint (0 Warnings, 0 Errors) grün.
* **Was wurde erledigt (Session 11.12.2026 – Clean UI Overhaul, Multi-Themes, Onboarding-Fix & Stats):**
  - [x] **README.md komplett aktualisiert:** Alle 67 Generatoren (LA, DSAL, BUS), Prüfungsmodus, 1v1-Duelle & Elo, API-Referenz und Projektstruktur dokumentiert.
  - [x] **Clean & Modern UI-Overhaul + 5 Themes:** Neues Design-System mit **Dark, Light, Plants, Coffee & Ocean** inkl. Tailwind-v4-Akzent-Remapping, gefixtem Pomodoro-Ring (`--ring-track`), nativer `color-scheme`/`scrollbar-color`/`accent-color`-Integration und bereinigten Light-Mode-Kontrasten.
  - [x] **AI-Slop & Bugs beseitigt:** Ungültige Tailwind-Farbstufen (`purple-650`, `rose-350`, `amber-455`, etc.), `hover:brightness-95`, harte Dark-Mode-Modals (`AuthModal`, `FeedbackModal`, `GitHubIssueModal`) und 5 hardcodierte `localhost:5001`-URLs (`GenericTaskRunner`, `StepTaskRunner`) behoben.
  - [x] **Onboarding-Tour komplett repariert & erweitert:** Fixed-Positioning-Bug (`+ scrollY`), Scroll-Schleife und async-Target-Timing behoben; auf 10 aktuelle Schritte inkl. Prüfungsmodus, 1v1-Duelle und Multi-Themes erweitert.
  - [x] **Neue Features:** Suche, Kategorie-Filter & „Zufällige Aufgabe“ im `ModuleSelector`; `GET /api/auth/stats` + `ProfilePage` mit echter Modulanzahl, täglicher Streak, 12-Wochen-Heatmap, Schwachstellen-Liste & Prüfungs-Historie; smarte Bruch-/Zahlen-Äquivalenz + `Enter`-Shortcut im `GenericTaskRunner`; Druck-/PDF-Export im `ExamPage`; `React.lazy` Code-Splitting in `App.tsx`.
  - [x] **Backend-Fixes:** `scoreController.ts` & `useLeaderboard.ts` auf alle 28 LA- und 4 BUS-Typen synchronisiert; `server/prisma/seed.ts` für `BUS_Questions.txt` angelegt.
  - [x] **Verifikation:** `npm run build --workspace=client` & `npm run lint --workspace=client` fehlerfrei (0 Errors, 0 Warnings).
* **Was wurde erledigt (Session 16.07.2026 – Onboarding-Overhaul):**
  - [x] **Onboarding-Tour komplett überarbeitet (`feature/onboarding-overhaul`):** Deckt jetzt alle Features ab, die seit der ursprünglichen Tour dazugekommen sind (Aufgaben lösen/Rechenweg, Live-Rangliste auf Aufgabenseite, globale Bestenliste, Pomodoro-Timer, Feedback-Button).
  - [x] **Auto-Navigation pro Schritt:** Jeder Schritt hat ein `navigateTo`-Ziel; die Tour wechselt automatisch auf den richtigen Tab (und wählt ggf. den Aufgabentyp `lin_alg_det`), bevor das Zielelement hervorgehoben wird. Verdrahtet über neue `onNavigate`-Prop in `App.tsx`.
  - [x] **Rest der Seite wird verdunkelt:** Statt nur einem Highlight-Kasten nutzt die Tour jetzt ein Spotlight mit "ausgestanztem" Loch (`.onboarding-spotlight` in `index.css` via riesigem `box-shadow`), sodass nur der Zielbereich sichtbar bleibt; pulsierender Ring zieht die Aufmerksamkeit auf sich. Alte `.spotlight-overlay-box`-Klasse entfernt.
  - [x] **Fehlende Ziel-IDs ergänzt:** `feedback-btn` + `help-btn` in `NavHeader`, `home-pomodoro-panel` + `home-quicknav-panel` in `HomePage`, `pomodoro-widget` in `PomodoroWidget`.
  - [x] **Tour-Schritte von 4 auf 9 erweitert** (Willkommen, Fächer/Aufgaben, Aufgabe lösen, Live-Rangliste, globale Bestenliste, Profil/Login, Pomodoro, Feedback/Hilfe, Theme-Toggle).
  - [x] **Typecheck (`tsc -b`) & Lint (`oxlint`) der geänderten Dateien fehlerfrei.**
* **Was wurde erledigt (Session 16.07.2026):**
  - [x] **Issue #4 behoben – Leaderboard-Flickern beim Filterwechsel:** Spinner-Block im Hauptbereich entfernt (verursachte Größenänderung des Kastens bei leerer vorheriger Liste), Ladezustand nur noch über absolut positionierte Top-Bar + Eck-Spinner.
  - [x] **Feste Panel-Höhe statt `min-h`:** `h-[28rem]` mit internem Scrollen, damit der Kasten beim Tab-Wechsel (z. B. Gesamt → Modul/DSAL ohne Einträge) nicht mehr schrumpft/wächst.
  - [x] **Modul-Chips wiederverwendet:** Die Modul-Auswahl ist nun die einzige Modul-Reihe und wird von "Modul"- und "Aufgabe"-Tab geteilt (keine doppelte Modul-Reihe mehr auf dem Aufgabe-Tab). Beim Wechsel Modul ↔ Aufgabe fährt nur die Aufgaben-Reihe rein/raus → smooth.
  - [x] **PR #5** (`fix/leaderboard-filters`) gegen `main` erstellt und gemerged.
  - [x] **Branches aufgeräumt:** `fix/leaderboard-filters`, `refactor/app-split` und `cursor/feedback-admin-panel` (lokal + remote) gelöscht; nur `main` verbleibt.
  - [x] Express-Grundgerüst mit TypeScript und modularer Verzeichnisstruktur eingerichtet.
  - [x] **Architektur-Refactor (Feedback Senior-Dev):** Einheitliches Task-JSON (`mathQuery`/`answer`/`explanation`) + **Registry-Pattern** Backend (`server/src/services/math/registry.ts`, Route `/api/tasks/:type`). Frontend nutzt nun generische `GenericTaskRunner`-Komponente statt domänenspezifischer `DeterminantTask`. User-Input wird normalisiert (Leerzeichen/Komma/Kleinschreibung) + UI-Eingabehinweis.
  - [x] Vitest Unit- und Integrationstests (Supertest) geschrieben (14/14 Pass).
  - [x] Prisma ORM mit SQLite und Tabellen (`User`, `TaskType`, `SolvedTask`, `Feedback`) initialisiert und migriert.
  - [x] Benutzerregistrierung und Login (JWT-basiert, PBKDF2-Passworthashs) im Backend.
  - [x] Profileinstellungen im Frontend (Anzeigename, Passwort ändern, Base64-Avatar-Upload).
  - [x] Dedizierte Startseite (Home) mit Schnellnavigation, Statistiken und Pomodoro-Timer-Konfiguration.
  - [x] Pomodoro-Timer mit stufenlosen Slidern (Fokus: 5-60 min, Pause: 1-30 min) zur Laufzeitanpassung.
  - [x] Schwebendes Pomodoro-Widget (minimierbare Pille in der Ecke mit kreisförmigem Fortschrittsring, der im maximierten Zustand vollständig gefüllt wird, Glocken-Sound bei Ablauf).
  - [x] Split-Screen-Layout auf der Aufgaben-Seite (links: Aufgaben/Rechnen, rechts: Modul-/Aufgaben-Rangliste mit Live-Aktualisierung).
  - [x] Flüssig gleitende Onboarding-Tour mit Spotlight (Zielbereich bleibt sichtbar, Rest wird per "ausgestanztem" Loch verdunkelt) und automatischer Navigation zum jeweiligen Tab/Aufgabentyp pro Schritt.
  - [x] Fehlerfreie Farbdarstellung im Dark- & Whitemode durch Bereinigung nicht-standardmäßiger Tailwind-Klassen (z. B. `slate-850` zu `slate-800`).
  - [x] Integration des `@custom-variant dark` in `index.css` zur Aktivierung der Tailwind v4 CSS-Klassen-Kopplung.
  - [x] GitHub-Verweis im Footer inklusive offiziellem GitHub-Logo, der das Repository in einem neuen Tab öffnet.
  - [x] **Feedback-System:** Einreichung (Bug/Feedback) im Frontend (`FeedbackModal`), Admin-Abruf (`GET /api/feedback`) und Speicherung via Prisma.
  - [x] **Feedback löschen:** Admin kann Einträge über `DELETE /api/feedback/:id` (Backend + Löschen-Button im `AdminPanel`) entfernen.
  - [x] **GitHub-Issue mit Eingabemodal:** Beim Erstellen eines Issues öffnet sich ein Modal (`GitHubIssueModal`), in dem Titel und Beschreibung vorab befüllt und anpassbar sind; Backend akzeptiert optionale `title`/`body`.
  - [x] **PII-Bereinigung im Issue-Template:** Absender (E-Mail) und Benutzer-ID wurden aus dem Standard-Issue-Body entfernt – es erscheinen nur noch Erstellungsdatum und App-Hinweis.
  - [x] **Dev-Skript:** `npm run dev` startet Server + Client parallel via `scripts/dev.sh`.
* **Aktuell in Arbeit / Unfertig:**
  - [ ] Implementierung weiterer Aufgabengeneratoren (z.B. Analysis oder Betriebssysteme).
  - [ ] Leaderboard mit Pagination oder Top-10-Filter ausstatten (optional).
* **Identifizierte Blocker / Probleme:**
  - Keine Blocker vorhanden.
* **Nächste konkrete Schritte:**
  1. Mathematischen Generator für Ableitungen (Analysis) im Backend entwerfen.
  2. Erste Betriebssysteme-Aufgabe (z. B. Speicher-Adressübersetzung) programmieren.
  3. Weitere Aufgabentypen in `LEADERBOARD_MODULE_TASKS` (useLeaderboard.ts) pflegen, sobald neue Generatoren live sind.

---

## 3. Priorisiertes Backlog (Roadmap)
*Hier stehen die großen Features, die noch anstehen.*

### Phase 1: MVP (Aufgabengenerierung)
- [x] Core: Mathematischer Generator für Lineare Algebra (Determinanten)
- [ ] Core: Mathematischer Generator für Analysis (Ableitungen)
- [x] Frontend: KaTeX-Integration zur sauberen Darstellung von Matrizen und Formeln

### Phase 2: User- & Leaderboard-System
- [x] DB: Schema für User und gelöste Aufgaben definiert
- [x] Backend: JWT-basierte Authentifizierung (Register/Login)
- [x] Backend: API-Endpunkt für Highscores (`/api/leaderboard`)
- [x] Frontend: Leaderboard-Tab und Profil-Ansicht mit echten Backend-Daten füttern
- [x] Frontend: Onboarding-Tutorial für neue User
- [x] Frontend: Light/Darkmode-Toggle
- [x] Frontend: Modulauswahl-Startseite (Dashboard)
- [x] Frontend: Eigene Startseite (Home) mit Pomodoro-Timer
- [x] Frontend: Persistentes Pomodoro-Timer-Widget
- [x] Frontend: Split-Screen-Layout mit Live-Ranglisten-Updates
- [x] Frontend: Profil bearbeiten (Anzeigename, Passwort, Avatar-Upload)
- [x] Backend: Feedback-System (Einreichung, Admin-Abruf, Löschen)
- [x] Backend: GitHub-Issue-Erstellung aus Feedback mit editierbarem Titel/Beschreibung
- [x] Frontend: Admin-Panel zum Verwalten/Löschen von Feedback und Erstellen von GitHub-Issues
- [x] Frontend: FeedbackModal zur Einreichung von Bugs/Feedback durch Nutzer