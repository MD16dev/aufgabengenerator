# AufgabenGenerator 🎓

**Eine interaktive Full-Stack-Übungsplattform für Informatik- und Mathematik-Studierende.**  
Dynamisch generierte Übungsaufgaben mit Schritt-für-Schritt-Musterlösungen in LaTeX, Probeklausuren im Prüfungsmodus, Echtzeit-1v1-Duelle mit Elo-Wertung, Live-Leaderboards und ein integrierter Pomodoro-Timer – alles in einem modernen Monorepo.

<p>
  <a href="https://aufgabengenerator.com"><img alt="Live Demo" src="https://img.shields.io/badge/Live-aufgabengenerator.com-22c55e?style=flat" /></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5%2F6-3178C6?logo=typescript&logoColor=white" />
  <img alt="Express" src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" />
  <img alt="Prisma + SQLite" src="https://img.shields.io/badge/Prisma-SQLite-2D3748?logo=prisma&logoColor=white" />
  <img alt="Socket.IO" src="https://img.shields.io/badge/Socket.IO-Realtime_Duels-010101?logo=socketdotio&logoColor=white" />
  <img alt="Tailwind CSS v4" src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white" />
</p>

> 🌐 **Live-Version:** Du kannst den AufgabenGenerator direkt ohne lokale Installation unter **[aufgabengenerator.com](https://aufgabengenerator.com)** nutzen.

---

## Inhaltsverzeichnis

- [Features](#-features)
- [Aufgabengeneratoren (67 Typen)](#-aufgabengeneratoren-67-typen)
- [Technologie-Stack](#️-technologie-stack)
- [Schnellstart](#-schnellstart)
- [Skripte, Tests & Build](#-skripte-tests--build)
- [Neuen Aufgabengenerator hinzufügen](#-neuen-aufgabengenerator-hinzufügen)
- [Admin-Rechte vergeben](#-admin-rechte-vergeben)
- [API-Überblick](#-api-überblick)
- [Projektstruktur](#️-projektstruktur)
- [Lizenz](#-lizenz)

---

## 🚀 Features

### 1. Dynamische Aufgabengenerierung (67 Generatoren)
* **Unendliche Aufgaben:** Jede Aufgabe wird zur Laufzeit algorithmisch auf dem Server erzeugt – keine erschöpfbaren Aufgabenpools.
* **LaTeX & Visualisierungen:** Formeln und Matrizen werden mit **KaTeX** gerendert; Datenstrukturen und Algorithmen nutzen interaktive Baum- (`TreeRenderer`), Graph- (`GraphRenderer`), Schritt-für-Schritt- (`StepTaskRunner`), Seitentabellen- (`PageTableTaskRunner`) sowie Drag-&-Drop-Scheduling-Komponenten (`SchedulingDragDropRunner`).
* **Registry-Architektur:** Alle Generatoren werden zentral in `server/src/services/math/registry.ts` registriert – neue Aufgabentypen erfordern keine Änderungen an Controllern oder Routen.

### 2. Prüfungsmodus (Exam Mode)
* **Zeitbudgetierte Probeklausuren:** Generiert realistische Klausuren pro Modul mit frei wählbarer Dauer (20–180 Minuten) und gewichteter Aufgabenverteilung.
* **Automatische Bewertung & Notenschlüssel:** Automatische Auswertung (bzw. Selbstbewertung bei offenen Schritten) mit Umrechnung in das deutsche Notensystem (`1.0` bis `5.0`) und Bestehensgrenze.
* **Prüfungs-Leaderboard:** Dedizierte Bestenliste pro Modul auf Basis des Best-30%-Durchschnitts.

### 3. Echtzeit 1v1-Duelle & Elo-Wertung
* **Live-Multiplayer über Socket.IO:** Spieler treten in Echtzeit mit identischen Aufgaben gegeneinander an (Win-Limit: 3, 5 oder 10 gelöste Aufgaben).
* **Modulspezifisches Elo-System:** Globale sowie fachspezifische Elo-Ratings (Lineare Algebra, Betriebssysteme, Formale Systeme, DSAL) inkl. Sieg/Niederlage-Statistik und eigenem Elo-Leaderboard.

### 4. Benutzer-, Ranglisten- & Anti-Cheat-System
* **Authentifizierung:** JWT-basierte Registrierung und Anmeldung mit serverseitigem PBKDF2-Hashing (SHA-512, individueller Salt pro User).
* **Profilverwaltung:** Anzeigename, Passwortänderung und Base64-Profilbild-Upload.
* **Live-Leaderboards:** Globale, modul- und aufgabenspezifische Ranglisten mit Echtzeit-Updates direkt neben der Aufgabe.
* **Anti-Cheat:** Sobald die Musterlösung aufgedeckt wird, sperrt sich die Eingabe und die Aufgabe wird mit `0` Punkten gewertet.

### 5. Feedback- & Admin-System
* **Feedback-Modal:** Nutzer (auch Gäste) können Bugs und Verbesserungsvorschläge direkt aus der App melden.
* **Admin-Panel:** Verwaltung aller Feedback-Einträge, direkte Erstellung von **GitHub Issues** (inkl. editierbarem Titel/Body und automatischer PII-Bereinigung) sowie Rollenverwaltung (Admin-Status vergeben/entziehen mit Schutz vor Selbst-Aussperrung).

### 6. Produktivität & UX
* **Integrierter Pomodoro-Timer:** Konfigurierbare Fokus- (5–60 Min.) und Pausenzeiten (1–30 Min.) auf dem Dashboard und als minimierbares, schwebendes Widget mit Web-Audio-Signalton.
* **URL-basiertes Virtual Routing:** Direkt verlinkbare Ansichten und Browser-Verlauf-Navigation über `useRoute`.
* **Light- & Dark-Mode:** Kontrastreiches Theming mit Tailwind CSS v4 (`@custom-variant dark`).
* **Spotlight-Onboarding:** Interaktive Einführungstour mit automatischer Tab-Navigation.

---

## 📚 Aufgabengeneratoren (67 Typen)

| Modul | Themenbereiche | Anzahl |
| --- | --- | :---: |
| **Lineare Algebra** | Determinanten (2×2, 3×3), Matrixmultiplikation, parametrisierte Matrizen & Inversion über $\mathbb{F}_p$, Polynom-Abbildungen, Eigenwerte & Diagonalisierbarkeit, Lineare Codes, Kombinatorik über $\mathbb{F}_q$ | **28** |
| **Datenstrukturen & Algorithmen (DSAL)** | Suchbäume (BST, AVL, Rot-Schwarz, B-Baum – Einfügen & Löschen), Sortieren (8 Verfahren), Graphen (BFS, DFS, TopoSort, Dijkstra, Bellman-Ford, Prim, Kruskal, Union-Find, Kosaraju, Floyd-Warshall), Hashing (6 Varianten), Optimierung (Knapsack, LCS, Simplex) | **35** |
| **Betriebssysteme (BUS)** | Anki-Fragen (Multiple Choice), Seitentabellen-Adressübersetzung, CPU-Scheduling (Gantt Drag & Drop, Wartezeiten) | **4** |

<details>
<summary>Alle registrierten Generator-IDs anzeigen</summary>

#### Lineare Algebra (28)
* **Grundlagen:** `lin_alg_det`, `lin_alg_det3x3`, `lin_alg_matmul`
* **Parametrisierte Matrizen über $\mathbb{F}_p$:** `calc_param_determinant_finite_field`, `calc_param_matrix_invertible`, `calc_param_matrix_rank`, `calc_param_matrix_kernel`, `calc_param_matrix_solution_count`
* **Lineare Abbildungen auf Polynomräumen:** `calc_poly_mapping_matrix`, `calc_poly_apply`, `calc_poly_image_basis`, `calc_poly_defect`, `calc_poly_composition`
* **Eigenwerte, Eigenvektoren & Diagonalisierbarkeit:** `calc_eigenbasis`, `calc_charpoly_expanded`, `calc_charpoly_factored`, `calc_eigenvalues`, `calc_eigenspace`, `calc_diagonalizable`
* **Lineare Codes:** `calc_linear_code_parameters`, `calc_linear_code_parity_check`, `calc_linear_code_nearest_neighbor`
* **Kombinatorik über $\mathbb{F}_q$:** `calc_gl_n_cardinality`, `calc_field_vecspace_size`, `calc_field_symmetric_count`, `calc_field_rref_rank_count`
* **Matrizeninversion & Urbilder über $\mathbb{F}_p$:** `calc_matrix_inverse_field`, `calc_preimage_field`

#### Datenstrukturen & Algorithmen (35)
* **Bäume:** `dsal_bst_insert`, `dsal_bst_delete`, `dsal_avl_insert`, `dsal_avl_delete`, `dsal_rb_insert`, `dsal_rb_delete`, `dsal_btree_insert`, `dsal_btree_delete`
* **Sortieren:** `dsal_sort_bubble`, `dsal_sort_insertion`, `dsal_sort_selection`, `dsal_sort_quick`, `dsal_sort_merge`, `dsal_sort_heap`, `dsal_sort_counting`, `dsal_sort_bucket`
* **Graphen:** `dsal_graph_bfs`, `dsal_graph_dfs`, `dsal_graph_topo`, `dsal_graph_dijkstra`, `dsal_graph_bellmanford`, `dsal_graph_prim`, `dsal_graph_kruskal`, `dsal_graph_unionfind`, `dsal_graph_kosaraju`, `dsal_graph_floydwarshall`
* **Hashing:** `dsal_hash_div_open`, `dsal_hash_div_linear`, `dsal_hash_div_quadratic`, `dsal_hash_mul_open`, `dsal_hash_mul_linear`, `dsal_hash_mul_quadratic`
* **Optimierung:** `dsal_opt_knapsack`, `dsal_opt_lcs`, `dsal_opt_simplex`

#### Betriebssysteme (4)
* `os_bus_anki`, `os_page_table`, `os_scheduling_gantt`, `os_scheduling_wait`

</details>

---

## 🛠️ Technologie-Stack

| Bereich | Technologien |
| --- | --- |
| **Frontend (`/client`)** | React 19, TypeScript, Vite 6, Tailwind CSS v4, KaTeX (`react-katex`), Lucide React, Socket.IO Client |
| **Backend (`/server`)** | Node.js, Express 4, TypeScript (`tsx`), Socket.IO, JWT, PBKDF2 (`crypto`) |
| **Datenbank** | SQLite (`dev.db`) mit Prisma ORM v5 |
| **Testing & Linting** | Vitest, Supertest (Backend), oxlint (Frontend) |
| **Monorepo** | npm Workspaces (`client`, `server`) |

---

## ⚡ Schnellstart

### Voraussetzungen
* **Node.js** v18 oder neuer
* **npm** v9+

### 1. Repository klonen & Abhängigkeiten installieren
```bash
git clone https://github.com/MD16dev/aufgabengenerator.git
cd aufgabengenerator
npm install
```

### 2. Umgebungsvariablen konfigurieren
Erstelle eine `.env`-Datei im Verzeichnis `server/` (wird über `.gitignore` ausgeschlossen und niemals committet):

```env
# server/.env
DATABASE_URL="file:./dev.db"
PORT=5001

# JWT-Signierung (in Produktion zwingend einen starken, zufälligen Wert setzen)
JWT_SECRET="dev-key-keep-it-secret"

# GitHub-Integration für Feedback-Issues (optional)
GITHUB_TOKEN=github_pat_xxx
GITHUB_REPO=MD16dev/aufgabengenerator

# Bootstrap-Admins (komma-getrennte Usernamen, Fallback: "MD16")
ADMIN_USERNAMES=MD16
```

### 3. Datenbank migrieren
```bash
npm run prisma:migrate --workspace=server
```

### 4. Entwicklungs-Server starten
Startet Backend und Frontend parallel über `scripts/dev.sh`:
```bash
npm run dev
```

* **Frontend:** [http://localhost:5173](http://localhost:5173)
* **Backend API:** [http://localhost:5001](http://localhost:5001) (Health-Check: `/health`)

---

## 🧪 Skripte, Tests & Build

| Befehl | Beschreibung |
| --- | --- |
| `npm run dev` | Startet Backend & Frontend parallel |
| `npm run dev:server` | Startet nur das Express-Backend (`tsx watch`) |
| `npm run dev:client` | Startet nur das Vite-Frontend |
| `npm run test:server` | Führt alle Backend-Unit- & API-Tests (Vitest + Supertest) aus |
| `npm run build --workspace=client` | Typecheck (`tsc -b`) + Produktions-Build des Frontends |
| `npm run build --workspace=server` | Kompiliert das Backend nach `server/dist/` |
| `npm run lint --workspace=client` | Führt `oxlint` auf dem Frontend aus |
| `npm run prisma:migrate --workspace=server` | Wendet Prisma-Migrationen an & generiert den Client |

---

## 🧩 Neuen Aufgabengenerator hinzufügen

Dank des Registry-Patterns sind nur wenige Schritte nötig:

1. **Generator implementieren:** Neue Funktion in `server/src/services/math/` oder `server/src/services/dsal/` anlegen, die ein `TaskData`-Objekt (`mathQuery`, `answer`, `explanation`, ...) zurückgibt.
2. **In der Registry anmelden:** Generator in `server/src/services/math/registry.ts` unter `taskGenerators` eintragen. Der Endpunkt `GET /api/tasks/:type` liefert ihn sofort aus.
3. **Tests & Frontend-Mapping:** Unit-Test in `server/src/tests/` ergänzen und den Aufgabentyp im Frontend (`ModuleSelector` / `useLeaderboard`) freischalten.

---

## 👤 Admin-Rechte vergeben

Admin-Rechte sind über `User.isAdmin` in der Datenbank und im JWT abgesichert. Es gibt drei Wege:

1. **Über das Admin-Panel (empfohlen):** Im Tab **Admin → Benutzer** beim gewünschten Account auf **„Zum Admin"** klicken.
2. **Über `server/.env` (`ADMIN_USERNAMES`):** Komma-getrennte Liste; beim nächsten Login wird `isAdmin = true` automatisch gesetzt.
3. **Direkt in SQLite:**
   ```bash
   cd server
   npx prisma db execute --stdin <<'SQL'
   UPDATE "User" SET "isAdmin" = 1 WHERE "username" = 'andererUser';
   SQL
   ```
   *(Danach einmal neu einloggen, damit ein frisches JWT ausgestellt wird.)*

> **Hinweis:** Ein Admin kann sich selbst die Admin-Rechte nicht entziehen, um eine Selbst-Aussperrung zu verhindern.

---

## 📡 API-Überblick

### Auth (`/api/auth`)
| Methode | Pfad | Auth | Beschreibung |
| --- | --- | --- | --- |
| `POST` | `/register` | – | Neuen Account registrieren |
| `POST` | `/login` | – | Login, gibt JWT + User-Profil zurück |
| `GET` | `/me` | JWT | Eigenes Profil inkl. `isAdmin` & Elo-Werten |
| `PUT` | `/profile` | JWT | Anzeigename, Passwort oder Base64-Avatar ändern |
| `GET` | `/users` | Admin | Liste aller Benutzer (ohne Passwort-Hashes) |
| `PATCH` | `/users/:id/admin` | Admin | Admin-Status eines Nutzers ändern |

### Aufgaben & Leaderboards (`/api/tasks`)
| Methode | Pfad | Auth | Beschreibung |
| --- | --- | --- | --- |
| `GET` | `/:type` | – | Generiert eine neue Aufgabe vom Typ `:type` |
| `POST` | `/solve` | JWT | Speichert Ergebnis (`solved` / `revealed`) und aktualisiert Score |
| `GET` | `/leaderboard` | Optional | Globale, Modul- oder Aufgaben-Rangliste |
| `GET` | `/elo-leaderboard` | Optional | Duell-Elo-Rangliste (global & pro Modul) |

### Prüfungsmodus (`/api/exam`)
| Methode | Pfad | Auth | Beschreibung |
| --- | --- | --- | --- |
| `POST` | `/generate` | JWT | Generiert einen zeitbudgetierten Prüfungsplan für ein Modul |
| `POST` | `/submit` | JWT | Speichert Prüfungsabgabe und berechnet Punkte, Prozent & Note |
| `GET` | `/leaderboard` | Optional | Prüfungs-Rangliste pro Modul (Best-30%-Schnitt) |

### Feedback (`/api/feedback`)
| Methode | Pfad | Auth | Beschreibung |
| --- | --- | --- | --- |
| `POST` | `/` | Optional | Bug oder Feedback einreichen |
| `GET` | `/` | Admin | Alle Einsendungen abrufen |
| `DELETE` | `/:id` | Admin | Einsendung löschen |
| `POST` | `/:id/github-issue` | Admin | GitHub-Issue aus Feedback erstellen |

### Echtzeit & Health
* **Socket.IO (`/`):** Echtzeit-Events für Duell-Lobby, Matchmaking, gemeinsame Aufgabenrunden und Elo-Berechnung (`server/src/services/duel/socketHandler.ts`).
* **`GET /health`:** Gibt `{ "status": "OK" }` zurück.

---

## 🗂️ Projektstruktur

```text
aufgabengenerator/
├── client/                          # React 19 + Vite + Tailwind v4 Frontend
│   └── src/
│       ├── components/              # TaskRunner (Generic, Step, Bus, PageTable, Scheduling),
│       │                            # ExamPage, DuelLobby/DuelRunner, AdminPanel,
│       │                            # TreeRenderer, GraphRenderer, PomodoroWidget, ...
│       ├── hooks/                   # useAuth, useDuelSocket, useLeaderboard, usePomodoro, useRoute
│       ├── App.tsx                  # Haupt-Layout & Navigation
│       └── types.ts                 # Gemeinsame Frontend-Typen
├── server/                          # Express + TypeScript + Prisma Backend
│   ├── prisma/                      # schema.prisma & Migrationen
│   └── src/
│       ├── controllers/             # auth, exam, feedback, score, task
│       ├── middleware/              # JWT- & Admin-Auth-Middleware
│       ├── routes/                  # auth, exam, feedback, task
│       ├── services/
│       │   ├── math/                # 28 LA- & 4 OS-Generatoren + registry.ts
│       │   ├── dsal/                # 35 DSAL-Generatoren (Bäume, Sortieren, Graphen, Hashing, Opt.)
│       │   ├── duel/                # Socket.IO-Handler, DuelManager & Elo-Berechnung
│       │   └── exam/                # Prüfungsplan-Generator & Exam-Leaderboard
│       ├── tests/                   # Vitest Unit- & Supertest API-Tests
│       └── utils/                   # PBKDF2-Crypto & Prisma-Client
├── scripts/
│   └── dev.sh                       # Startet Server + Client parallel
└── package.json                     # npm-Workspaces-Konfiguration
```

---

## 📄 Lizenz

Dieses Projekt wurde für Kommilitonen zur gemeinsamen Prüfungsvorbereitung entwickelt. Lizenzfrei und Open-Source.
