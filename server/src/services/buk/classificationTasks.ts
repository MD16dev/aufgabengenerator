import { BukProofItem, BukProofCollectionMeta } from './types';

export const CLASSIFICATION_META: BukProofCollectionMeta = {
  typeId: 'buk_proof_classification',
  title: 'Komplexitäts-Tabellen, Beweisen/Widerlegen & Approximation',
  shortTitle: 'Tabellen & Approximation',
  description:
    'Reduktionsketten-Tabellen ($\\le_p$ vs. $\\le_m$), Klassentrennungen (P, NP, coNP, PSPACE, EXPTIME, r.a.) sowie Approximationsalgorithmen (VC, $\\Delta$-TSP, Coloring).',
  wikiSlug: 'buk-approximation-conp-pspace',
};

export const CLASSIFICATION_TASKS: BukProofItem[] = [
  {
    id: 'cls-orig-1',
    title: 'Reduktionsketten-Tabelle A–E (mit $P \\neq \\text{NP}$)',
    topic: 'Reduktionsketten-Tabelle ($\\le_p$ vs. $\\le_m$)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Für fünf Entscheidungsprobleme $A, B, C, D, E$ ist bekannt:\n1. $\\text{GRAPHZUSAMMENHANG} \\le_p A \\le_m \\text{FEEDBACK VERTEX SET} \\le_m B \\le_m \\text{DIAGONALSPRACHE}$\n2. $\\text{PARTITION} \\le_p C \\le_p \\text{PCP} \\le_m E \\le_m H_{\\text{tot}}$\n3. $D \\le_p \\text{HAMILTONKREIS} \\le_p E$\n4. $\\text{PRIMZAHL} \\le_m D \\le_p \\text{GRAPHISOMORPHIE} \\le_m B \\le_m \\text{HALTEPROBLEM}$\n\nNehmen Sie an, dass **$P \\neq \\text{NP}$** gilt. Markieren Sie sicher wahre Aussagen mit **J**, sicher falsche mit **N** (inkl. Bedingungsnummer) und nicht ableitbare mit **–**.\n*Hinweis: Achten Sie auf den Unterschied zwischen $\\le_p$ und $\\le_m$!*',
    table: {
      headers: ['Problem', 'in P', 'in NP', 'NP-schwer', 'entscheidbar', 'semi-entsch.', 'unentscheidbar'],
      rows: [
        ['A', '?', '?', '?', '?', '?', '?'],
        ['B', '?', '?', '?', '?', '?', '?'],
        ['C', '?', '?', '?', '?', '?', '?'],
        ['D', '?', '?', '?', '?', '?', '?'],
        ['E', '?', '?', '?', '?', '?', '?'],
      ],
    },
    hints: [
      'Achte auf $\\le_m$ vs. $\\le_p$: Aus $A \\le_m \\text{FVS}$ folgt entscheidbar, aber NICHT `in NP`!',
      'Kombi-Trick für $B$: $B \\le_m D_{\\text{diag}}$ ($\\overline{B}$ semi-e.) UND $B \\le_m H$ ($B$ semi-e.) $\\implies B$ ist **entscheidbar**!',
    ],
    solutionSteps: [
      '**A:** Aus (1) $A \\le_m \\text{FVS}$ (entscheidbar) $\\implies$ entscheidbar (J), semi-e. (J), nicht unentsch. (N). Rest offen (`–`).',
      '**B:** Aus (4) $B \\le_m H \\implies B$ semi-e. (J); aus (1) $B \\le_m D_{\\text{diag}} \\implies \\overline{B} \\le_m \\overline{D_{\\text{diag}}} \\implies \\overline{B}$ semi-e. Per Satz von Post ist $B$ **entscheidbar** (J aus $1 \\land 4$) und nicht unentscheidbar (N).',
      '**C:** Aus (2) $\\text{PARTITION} \\le_p C \\implies$ NP-schwer (J) und unter $P \\neq \\text{NP}$ nicht in P (N). Aus $C \\le_p \\text{PCP} \\implies$ semi-e. (J).',
      '**D:** Aus (3) oder (4) $D \\le_p \\text{HK}$ (bzw. GI) $\\implies D \\in \\text{NP}$ (J), entscheidbar (J), semi-e. (J), nicht unentsch. (N).',
      '**E:** Aus (2) $\\text{PCP} \\le_m E \\implies$ unentscheidbar (J), nicht entscheidbar (N), nicht in NP (N), nicht in P (N). Aus (3) $\\text{HK} \\le_p E \\implies$ NP-schwer (J)!',
    ],
    solutionTable: {
      headers: ['Problem', 'in P', 'in NP', 'NP-schwer', 'entscheidbar', 'semi-entsch.', 'unentscheidbar'],
      rows: [
        ['A', '–', '–', '–', 'J (1)', 'J (1)', 'N (1)'],
        ['B', '–', '–', '–', 'J (1 ∧ 4)', 'J (4)', 'N (1 ∧ 4)'],
        ['C', 'N (2)', '–', 'J (2)', '–', 'J (2)', '–'],
        ['D', '–', 'J (3 ∨ 4)', '–', 'J (3 ∨ 4)', 'J (3 ∨ 4)', 'N (3 ∨ 4)'],
        ['E', 'N (2 ∨ 3)', 'N (2)', 'J (3)', 'N (2)', '–', 'J (2)'],
      ],
    },
  },
  {
    id: 'cls-orig-2',
    title: 'Reduktionsketten-Tabelle $L_1$–$L_5$ (Entscheidbarkeit & $H_{\\text{tot}}$)',
    topic: 'Reduktionsketten-Tabelle',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Für fünf Entscheidungsprobleme $L_1, L_2, L_3, L_4, L_5$ ist bekannt:\n1. $L_1 \\le_m H_{\\text{tot}} \\le_m L_2$\n2. $L_3 \\le_m \\text{Graphzusammenhang} \\le_m L_1 \\le_m H_\\varepsilon$\n3. $L_4 \\le_m H_\\varepsilon \\le_m H \\le_m \\text{PCP}$\n4. $L_5 \\le_m H_{\\text{tot}} \\le_m \\overline{L_5}$\n\nMarkieren Sie sicher wahre Aussagen mit **J**, sicher falsche mit **N** (mit Bedingungsnummer) und nicht ableitbare mit **–**.',
    table: {
      headers: ['Problem', 'entscheidbar', 'semi-entscheidbar', 'unentscheidbar'],
      rows: [
        ['L₁', '?', '?', '?'],
        ['L₂', '?', '?', '?'],
        ['L₃', '?', '?', '?'],
        ['L₄', '?', '?', '?'],
        ['L₅', '?', '?', '?'],
      ],
    },
    hints: [
      'Weder $H_{\\text{tot}}$ noch $\\overline{H_{\\text{tot}}}$ ist semi-entscheidbar! Bei (4) ergibt $H_{\\text{tot}} \\le_m \\overline{L_5}$ sofort $\\overline{H_{\\text{tot}}} \\le_m L_5$!',
    ],
    solutionSteps: [
      '**$L_1$:** $L_1 \\le_m H_\\varepsilon \\implies$ semi-e. (J aus 2); Entscheidbarkeit offen (`–`).',
      '**$L_2$:** $H_{\\text{tot}} \\le_m L_2 \\implies$ nicht semi-e. (N), nicht entsch. (N), unentsch. (J aus 1).',
      '**$L_3$:** $L_3 \\le_m \\text{Graphzus.} \\implies$ entsch. (J), semi-e. (J), nicht unentsch. (N aus 2).',
      '**$L_4$:** $L_4 \\le_m H_\\varepsilon \\implies$ semi-e. (J aus 3); Entscheidbarkeit offen (`–`).',
      '**$L_5$:** $H_{\\text{tot}} \\le_m \\overline{L_5} \\implies \\overline{H_{\\text{tot}}} \\le_m L_5 \\implies$ nicht semi-e. (N), nicht entsch. (N), unentsch. (J aus 4).',
    ],
    solutionTable: {
      headers: ['Problem', 'entscheidbar', 'semi-entscheidbar', 'unentscheidbar'],
      rows: [
        ['L₁', '–', 'J (2)', '–'],
        ['L₂', 'N (1)', 'N (1)', 'J (1)'],
        ['L₃', 'J (2)', 'J (2)', 'N (2)'],
        ['L₄', '–', 'J (3)', '–'],
        ['L₅', 'N (4)', 'N (4)', 'J (4)'],
      ],
    },
  },
  {
    id: 'cls-orig-3',
    title: 'Reduktionsketten-Tabelle mit coNP (A–E, $P \\neq \\text{NP}$)',
    topic: 'Reduktionsketten-Tabelle (NP & coNP)',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Für fünf Entscheidungsprobleme $A, B, C, D, E$ ist bekannt:\n1. $A \\le_p \\text{DOMINATING SET} \\le_p B \\le_m H_{\\text{tot}}$\n2. $\\text{TAUTOLOGY} \\le_p C \\le_p \\text{NON-HAM-CYCLE} \\le_p B \\le_m H \\le_m D$\n3. $\\text{GRAPHZUSAMMENHANG} \\le_p E \\le_p \\text{PARTITION} \\le_p A \\le_m H_{\\text{tot}}$\n4. $\\text{SUBSET-SUM} \\le_m E \\le_p \\text{MATCHING} \\le_p D \\le_m H_\\varepsilon$\n\nNehmen Sie an, dass **$P \\neq \\text{NP}$** gilt. Füllen Sie die Klassifikationstabelle aus (J / N mit Bedingungsnummer, oder –).\n*Hinweis: Achten Sie auf den Unterschied zwischen $\\le_p$ und $\\le_m$!*',
    table: {
      headers: ['Problem', 'in P', 'in NP', 'NP-schwer', 'in coNP', 'coNP-schwer', 'entsch.', 'semi-e.', 'unentsch.'],
      rows: [
        ['A', '?', '?', '?', '?', '?', '?', '?', '?'],
        ['B', '?', '?', '?', '?', '?', '?', '?', '?'],
        ['C', '?', '?', '?', '?', '?', '?', '?', '?'],
        ['D', '?', '?', '?', '?', '?', '?', '?', '?'],
        ['E', '?', '?', '?', '?', '?', '?', '?', '?'],
      ],
    },
    hints: [
      'Aus $P \\neq \\text{NP}$ folgt auch $P \\neq \\text{coNP}$! Beachte bei $E$: $E \\le_p \\text{MATCHING} \\in P \\implies E \\in P$ (und $\\text{SUBSET-SUM} \\le_m E$ widerspricht dem nicht, weil es nur $\\le_m$ ist)!',
    ],
    solutionSteps: [
      '**A:** In NP (1) und NP-schwer (3) $\\implies A \\notin P$ (3), entscheidbar (1).',
      '**B:** NP-schwer (1), coNP-schwer (2), $B \\notin P$ (1 oder 2), semi-e. (2).',
      '**C:** coNP-vollständig aus (2) $\\implies C \\notin P$ (2), entscheidbar (2).',
      '**D:** Unentscheidbar aus (2), semi-e. aus (4) $\\implies \\notin P, \\notin \\text{NP}, \\notin \\text{coNP}$.',
      '**E:** $E \\in P$ aus (4) $\\implies$ in NP, in coNP, weder NP- noch coNP-schwer (da $P \\neq \\text{NP}$), entscheidbar.',
    ],
    solutionTable: {
      headers: ['Problem', 'in P', 'in NP', 'NP-schwer', 'in coNP', 'coNP-schwer', 'entsch.', 'semi-e.', 'unentsch.'],
      rows: [
        ['A', 'N (3)', 'J (1)', 'J (3)', '–', '–', 'J (1)', 'J (1)', 'N (1)'],
        ['B', 'N (1 ∨ 2)', '–', 'J (1)', '–', 'J (2)', '–', 'J (2)', '–'],
        ['C', 'N (2)', '–', '–', 'J (2)', 'J (2)', 'J (2)', 'J (2)', 'N (2)'],
        ['D', 'N (2)', 'N (2)', '–', 'N (2)', '–', 'N (2)', 'J (4)', 'J (2)'],
        ['E', 'J (4)', 'J (4)', 'N (4)', 'J (4)', 'N (4)', 'J (4)', 'J (4)', 'N (4)'],
      ],
    },
    commonPitfalls: [
      'Bei $E$ nicht von $\\text{SUBSET-SUM} \\le_m E$ verwirren lassen: Da es nur eine $\\le_m$-Reduktion ist (keine $\\le_p$!), folgt daraus *nicht*, dass $E$ NP-schwer ist — im Gegenteil liegt $E \\in P$ wegen $E \\le_p \\text{MATCHING}$!',
    ],
  },
  {
    id: 'cls-orig-4a',
    title: 'Gilt $\\text{SAT} \\le_p H$?',
    topic: 'Polynomielle Reduktion auf unentscheidbare Sprache',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen oder widerlegen Sie:\n\n$$\\text{SAT} \\le_p H$$\n\n(Dabei bezeichnet $H$ das allgemeine Halteproblem.)',
    hints: [
      'Konstruiere in $\\mathcal{O}(|\\varphi|)$ die Ausgabe $f(\\varphi) := \\langle M_{\\text{eval}} \\rangle \\varphi$ für eine **feste** TM $M_{\\text{eval}}$, die alle $2^n$ Belegungen durchprobiert und genau bei Erfüllung hält!',
    ],
    solutionSteps: [
      '**Behauptung:** Die Aussage ist **WAHR** ($\\text{SAT} \\le_p H$).',
      '**Konstruktion:** Sei $M_{\\text{eval}}$ eine feste TM, die bei Eingabe einer KNF-Formel $\\varphi$ alle $2^n$ Wahrheitsbelegungen durchprobiert, bei einer erfüllenden Belegung anhält und sonst in eine Endlosschleife geht. Definiere $f(\\varphi) := \\langle M_{\\text{eval}} \\rangle \\varphi$.',
      '**Polynomielle Laufzeit & Korrektheit:** Da $\\langle M_{\\text{eval}} \\rangle$ konstant ist, läuft $f$ in $\\mathcal{O}(|\\varphi|)$ (polynomiell!). Es gilt $\\varphi \\in \\text{SAT} \\iff M_{\\text{eval}}$ hält auf $\\varphi \\iff \\langle M_{\\text{eval}} \\rangle \\varphi \\in H$.',
    ],
  },
  {
    id: 'cls-orig-4b',
    title: 'Trennungsbeispiele: Entweder in NP / PSPACE oder rekursiv aufzählbar',
    topic: 'Komplexitäts- vs. Berechenbarkeitsklassen',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Geben Sie ein konkretes Problem an (und begründen Sie Ihre Wahl), das **entweder** in $\\text{PSPACE}$ (bzw. $\\text{NP}$) liegt **oder** rekursiv aufzählbar (semi-entscheidbar) ist, aber **nicht beides**.',
    hints: [
      'Da $\\text{NP} \\subseteq \\text{PSPACE} \\subseteq \\text{entscheidbar} \\subseteq \\text{r.a.}$ gilt, musst du ein Problem wählen, das **r.a., aber unentscheidbar** ist!',
    ],
    solutionSteps: [
      '**Beispiel:** Das allgemeine Halteproblem $H$ (oder $H_\\varepsilon$ oder $\\text{PCP}$).',
      '**Begründung:** $H$ ist rekursiv aufzählbar (semi-entscheidbar durch Simulation mit universeller TM), aber **unentscheidbar**. Da alle Probleme in $\\text{NP}$ bzw. $\\text{PSPACE}$ entscheidbar sind, liegt $H$ weder in $\\text{NP}$ noch in $\\text{PSPACE}$.',
    ],
  },
  {
    id: 'cls-orig-5a',
    title: 'Zeigen Sie: $P \\subseteq \\text{PSPACE}$',
    topic: 'Komplexitätsklassen-Hierarchie',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie die Inklusion\n\n$$P \\subseteq \\text{PSPACE}.$$',
    hints: [
      'Wie viele Bandzellen kann der Kopf einer TM in $p(n)$ Schritten höchstens besuchen?',
    ],
    solutionSteps: [
      'Sei $L \\in P$, entschieden von einer DTM $M$ in höchstens $p(n)$ Schritten. Da der Kopf pro Rechenschritt höchstens eine Zelle weiterbewegt wird, benutzt $M$ höchstens $n + p(n)$ Bandzellen — ein Polynom in $n$. Also $L \\in \\text{PSPACE}$.',
    ],
  },
  {
    id: 'cls-orig-5b',
    title: 'Trennungsbeispiel: EXPTIME-berechenbar vs. WHILE-berechenbar',
    topic: 'Komplexität vs. Berechenbarkeit',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Geben Sie eine Funktion an, die **entweder** in exponentieller Zeit von einer TM berechnet werden kann **oder** $\\text{WHILE}$-berechenbar ist (aber nicht beides). Begründen Sie Ihre Antwort.',
    hints: [
      'Jede in exponentieller Zeit berechenbare Funktion ist auch $\\text{WHILE}$-berechenbar! Suche also eine $\\text{WHILE}$-berechenbare Funktion außerhalb von EXPTIME (z. B. Ackermann $A(n, n)$ oder die überall undefinierte Funktion $u$).',
    ],
    solutionSteps: [
      '**Beispiel 1:** Die Ackermann-Funktion $f(n) := A(n, n)$. Sie ist Turing- und damit $\\text{WHILE}$-berechenbar, wächst aber schneller als jede einfach-exponentielle (und jede LOOP-berechenbare) Funktion — sie ist also nicht in exponentieller Zeit berechenbar.',
      '**Beispiel 2:** Die überall undefinierte Funktion $u$ (`WHILE x0 = 0 DO x0 := 0 END`), die nie terminiert.',
    ],
  },
  {
    id: 'cls-orig-6',
    title: 'Reduktionsketten-Tabelle A–D & Widerlegung zu NP-Vollständigkeit',
    topic: 'Reduktionsketten-Tabelle',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Für vier Entscheidungsprobleme $A, B, C, D$ ist bekannt:\n1. $A \\le_p \\text{SAT} \\le_p B$\n2. $A \\le_p C$\n3. $B \\le_p \\text{SAT} \\le_p D$\n\n1. Füllen Sie die Tabelle aus (**unabhängig** davon, ob $P = \\text{NP}$ oder $P \\neq \\text{NP}$ gilt).\n2. Beweisen oder widerlegen Sie: *Aus $A$ NP-vollständig und $A \\le_p B$ folgt, dass $B$ NP-vollständig ist.*',
    table: {
      headers: ['Problem', 'in NP', 'NP-schwer', 'NP-vollständig'],
      rows: [
        ['A', '?', '?', '?'],
        ['B', '?', '?', '?'],
        ['C', '?', '?', '?'],
        ['D', '?', '?', '?'],
      ],
    },
    hints: [
      'Zu 2: $B$ ist zwar sicher NP-schwer, muss aber nicht in NP liegen (Gegenbeispiel $B = H$)!',
    ],
    solutionSteps: [
      '**1. Tabelle:** $A \\in \\text{NP}$ (1); $B$ liegt in NP (3) und ist NP-schwer (1), also NP-vollständig (1 $\\land$ 3); über $C$ folgt nichts; $D$ ist NP-schwer (3).',
      '**2. FALSCH (Widerlegung):** Wähle $A = \\text{SAT}$ (NPC) und $B = H$ (Halteproblem). Es gilt $\\text{SAT} \\le_p H$, aber $H$ ist unentscheidbar, also $H \\notin \\text{NP}$ und somit nicht NP-vollständig.',
    ],
    solutionTable: {
      headers: ['Problem', 'in NP', 'NP-schwer', 'NP-vollständig'],
      rows: [
        ['A', 'J (1)', '–', '–'],
        ['B', 'J (3)', 'J (1)', 'J (1 ∧ 3)'],
        ['C', '–', '–', '–'],
        ['D', '–', 'J (3)', '–'],
      ],
    },
  },
  {
    id: 'cls-orig-7',
    title: '7-Spalten-Reduktionsketten-Tabelle A–D (ohne Annahme $P \\neq \\text{NP}$)',
    topic: 'Reduktionsketten-Tabelle ($\\le_p$ vs. $\\le_m$)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Für vier Entscheidungsprobleme $A, B, C, D$ ist bekannt:\n1. $A \\le_p \\text{VERTEX COVER} \\le_p B \\le_m H_\\varepsilon$\n2. $C \\le_p H_\\varepsilon \\le_p B$\n3. $\\text{MATCHING} \\le_m C \\le_m D \\le_p H_\\varepsilon$\n4. $\\text{SATISFIABILITY} \\le_p A \\le_p C \\le_p H_{\\text{tot}}$\n5. $\\text{MATCHING} \\le_p D \\le_p \\text{VERTEX COVER}$\n\nMarkieren Sie sicher wahre (**J**) und sicher falsche (**N**) Aussagen **unabhängig davon, ob $P = \\text{NP}$ oder $P \\neq \\text{NP}$ gilt** (inkl. Bedingungsnummer; sonst **–**).\n*Hinweis: Achten Sie auf den Unterschied zwischen $\\le_p$ und $\\le_m$!*',
    table: {
      headers: ['Problem', 'in P', 'in NP', 'NP-schwer', 'NP-vollst.', 'entsch.', 'semi-e.', 'unentsch.'],
      rows: [
        ['A', '?', '?', '?', '?', '?', '?', '?'],
        ['B', '?', '?', '?', '?', '?', '?', '?'],
        ['C', '?', '?', '?', '?', '?', '?', '?'],
        ['D', '?', '?', '?', '?', '?', '?', '?'],
      ],
    },
    hints: [
      'Da $P \\neq \\text{NP}$ NICHT vorausgesetzt ist, bleibt `in P` für NP-vollständige Probleme (`A`) offen (`–`)! Für `B` gilt `in P = N`, weil `B` unentscheidbar ist!',
    ],
    solutionSteps: [
      '**A:** In NP (1) und NP-schwer (4) $\\implies$ NP-vollst. (1 $\\land$ 4), entscheidbar (1). `in P` bleibt offen (`–`).',
      '**B:** Unentscheidbar (2) $\\implies \\notin P, \\notin \\text{NP}$, nicht NPC, nicht entsch. NP-schwer (1), semi-e. (1).',
      '**C:** NP-schwer (4); aus (3 $\\land$ 5) $C \\le_m D \\le_p \\text{VC} \\implies$ entscheidbar (3 $\\land$ 5), semi-e. (2 $\\lor$ 3). `in NP` offen (nur $\\le_m$)!',
      '**D:** $D \\le_p \\text{VC} \\implies$ in NP (5), entscheidbar (5), semi-e. (3 $\\lor$ 5). NP-Schwere offen (nur $\\le_m$ von $C$)!',
    ],
    solutionTable: {
      headers: ['Prob.', 'in P', 'in NP', 'NP-schw.', 'NP-vollst.', 'entsch.', 'semi-e.', 'unentsch.'],
      rows: [
        ['A', '–', 'J (1)', 'J (4)', 'J (1 ∧ 4)', 'J (1)', 'J (1)', 'N (1)'],
        ['B', 'N (2)', 'N (2)', 'J (1)', 'N (2)', 'N (2)', 'J (1)', 'J (2)'],
        ['C', '–', '–', 'J (4)', '–', 'J (3 ∧ 5)', 'J (2 ∨ 3)', 'N (3 ∧ 5)'],
        ['D', '–', 'J (5)', '–', '–', 'J (5)', 'J (3 ∨ 5)', 'N (5)'],
      ],
    },
  },
  {
    id: 'cls-gen-1',
    title: '2-Approximationsalgorithmus für VERTEX COVER (Matching-Heuristik)',
    topic: 'Approximationsalgorithmen',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Wir betrachten das Minimierungsproblem **VERTEX COVER** auf einem ungerichteten Graphen $G = (V, E)$.\n\n1. Beschreiben Sie den polynomiellen **2-Approximationsalgorithmus** (Matching-Heuristik).\n2. Beweisen Sie die Approximationsgüte $|C| \\le 2 \\cdot \\text{OPT}$.\n3. Geben Sie ein Beispiel an, das zeigt, dass Faktor $2$ scharf ist.',
    hints: [
      'Wähle iterativ eine unüberdeckte Kante $\\{u, v\\}$, nimm **beide** Endpunkte in $C$ auf und lösche alle inzidenten Kanten. Die gewählten Kanten bilden ein Matching $M$ mit $\\text{OPT} \\ge |M|$!',
    ],
    solutionSteps: [
      '**1. Algorithmus:** Solange noch Kanten vorhanden sind, wähle $\\{u, v\\}$, füge $u, v$ zu $C$ hinzu (und $\\{u, v\\}$ zu $M$) und lösche alle zu $u$ oder $v$ inzidenten Kanten.',
      '**2. Beweis:** Die Kanten in $M$ sind paarweise knotendisjunkt (Matching). Jedes optimale Vertex Cover $C^*$ braucht pro Kante in $M$ mindestens einen eigenen Knoten $\\implies \\text{OPT} = |C^*| \\ge |M|$. Wegen $|C| = 2|M|$ folgt $|C| \\le 2 \\cdot \\text{OPT}$.',
      '**3. Schärfe:** Schon für eine einzelne Kante $K_2$ gilt $\\text{OPT} = 1$, aber $|C| = 2 = 2 \\cdot \\text{OPT}$.',
    ],
  },
  {
    id: 'cls-gen-2a',
    title: '2-Approximation für $\\Delta$-TSP (MST-Heuristik)',
    topic: 'Approximationsalgorithmen',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Beschreiben Sie die **MST-Heuristik** für das metrische Traveling-Salesperson-Problem ($\\Delta$-TSP) und beweisen Sie, dass sie eine polynomielle **2-Approximation** liefert.',
    hints: [
      'Berechne MST $T$ ($c(T) \\le \\text{OPT}$), verdopple Kanten ($2 c(T)$) und nutze Shortcutting per Dreiecksungleichung!',
    ],
    solutionSteps: [
      '**Algorithmus:** 1. Berechne MST $T$. 2. Verdopple jede Kante von $T$ und bilde eine Eulertour (Kosten $2 c(T)$). 3. Überspringe bereits besuchte Städte (Shortcutting) zu einer Hamilton-Tour $H$.',
      '**Beweis:** Entfernt man eine Kante aus einer optimalen Tour $H^*$, entsteht ein Spannbaum $T^*$, also $c(T) \\le c(T^*) \\le \\text{OPT}$. Wegen der Dreiecksungleichung verkürzt Shortcutting die Tour: $c(H) \\le 2 c(T) \\le 2 \\cdot \\text{OPT}$.',
    ],
  },
  {
    id: 'cls-gen-2b',
    title: 'Nicht-Approximierbarkeit des allgemeinen (nicht-metrischen) TSP',
    topic: 'Approximationshärte',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie: Falls $P \\neq \\text{NP}$, gibt es für das **allgemeine (nicht-metrische) TSP** für *keine* Konstante $\\alpha \\ge 1$ einen polynomiellen $\\alpha$-Approximationsalgorithmus.',
    hints: [
      'Reduziere **HAMILTONIAN CYCLE** auf $\\alpha$-approx. TSP: Kanten aus $E$ erhalten Gewicht $1$, Nicht-Kanten Gewicht $\\lceil \\alpha n \\rceil + 1$!',
    ],
    solutionSteps: [
      '**Annahme:** Es gibt einen polynomiellen $\\alpha$-Approximationsalgorithmus $A$ für allgemeines TSP. Zu einer HC-Instanz $G = (V, E)$ ($n = |V|$) definiere $d(u, v) := 1$ falls $\\{u, v\\} \\in E$, sonst $\\lceil \\alpha n \\rceil + 1$.',
      '**Lücke:** Hat $G$ einen Hamiltonkreis, gilt $\\text{OPT} = n$, also liefert $A$ eine Tour der Länge $\\le \\alpha n$. Hat $G$ keinen Hamiltonkreis, benutzt jede Tour mind. eine Nicht-Kante und hat Länge $> \\alpha n$. Damit entscheidet $A$ das NP-vollständige Problem HC in Polyzeit $\\implies P = \\text{NP}$, Widerspruch!',
    ],
  },
  {
    id: 'cls-gen-3',
    title: 'Greedy-Coloring mit höchstens $\\Delta + 1$ Farben',
    topic: 'Approximationsalgorithmen',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Sei $G = (V, E)$ ein ungerichteter Graph mit Maximalgrad $\\Delta$.\n\n1. Beschreiben Sie den **Greedy-Algorithmus** zur Knotenfärbung und zeigen Sie, dass er stets mit höchstens **$\\Delta + 1$ Farben** auskommt.\n2. Geben Sie ein Beispiel an, bei dem Greedy sehr viel mehr Farben als $\\chi(G)$ benötigt.',
    hints: [
      '1. Jeder Knoten hat höchstens $\\Delta$ Nachbarn $\\implies$ mind. eine von $\\Delta + 1$ Farben ist frei. 2. Bipartiter Krone-Graph ($K_{m,m}$ ohne perfektes Matching) mit ungünstiger Reihenfolge!',
    ],
    solutionSteps: [
      '**1. Greedy-Algorithmus:** Iteriere über $v_1, \\dots, v_n$ und gib $v_i$ jeweils die kleinste Farbe aus $\\{1, \\dots, \\Delta + 1\\}$, die kein bereits gefärbter Nachbar besitzt. Da $v_i$ höchstens $\\Delta$ Nachbarn hat, bleibt stets mind. eine Farbe frei.',
      '**2. Schlechtes Beispiel:** Im bipartiten Graphen $K_{m,m}$ minus perfektes Matching ($\\chi(G) = 2$) verbraucht Greedy bei Reihenfolge $a_1, b_1, a_2, b_2, \\dots, a_m, b_m$ genau $m$ Farben.',
    ],
  },
  {
    id: 'cls-orig-8',
    title: 'Reduktionsketten-Tabelle A–E mit coNP (ohne Annahme $P \\neq \\text{NP}$)',
    topic: 'Reduktionsketten-Tabelle (NP & coNP)',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Für fünf Entscheidungsprobleme $A, B, C, D, E$ ist bekannt:\n1. $\\text{MATCHING} \\le_p A \\le_p \\text{HAMILTONIAN PATH} \\le_p B \\le_m H_{\\text{tot}}$\n2. $\\text{UNSAT} \\le_p D \\le_p \\text{coDOMINATING SET} \\le_p E \\le_m H_\\varepsilon \\le_m C$\n3. $B \\le_p \\text{HITTING SET} \\le_p E \\le_m H_{\\text{tot}}$\n4. $\\text{DOMINATING SET} \\le_m A \\le_p \\text{GRAPHZUSAMMENHANG} \\le_p C \\le_m H$\n\nMarkieren Sie alle sicher geltenden Aussagen (**J** + Bedingungsnummer, sonst **–**) — **unabhängig davon, ob $P = \\text{NP}$ oder $P \\neq \\text{NP}$ gilt**!\n*Hinweis: Achten Sie auf den Unterschied zwischen $\\le_p$ und $\\le_m$!*',
    table: {
      headers: ['Problem', 'in P', 'in NP', 'NP-schwer', 'in coNP', 'coNP-schwer', 'entsch.', 'semi-e.', 'unentsch.'],
      rows: [
        ['A', '?', '?', '?', '?', '?', '?', '?', '?'],
        ['B', '?', '?', '?', '?', '?', '?', '?', '?'],
        ['C', '?', '?', '?', '?', '?', '?', '?', '?'],
        ['D', '?', '?', '?', '?', '?', '?', '?', '?'],
        ['E', '?', '?', '?', '?', '?', '?', '?', '?'],
      ],
    },
    hints: [
      'Achte bei $A$: Aus (4) folgt $A \\le_p \\text{GRAPHZUSAMMENHANG} \\in P \\implies A \\in P$, also auch in NP, in coNP, entscheidbar und semi-entscheidbar!',
      'Bei $C$: Aus (2) folgt $H_\\varepsilon \\le_m C \\implies$ unentscheidbar; aus (4) folgt $C \\le_m H \\implies$ semi-entscheidbar!',
    ],
    solutionSteps: [
      '**$A$:** Aus (4) $A \\le_p \\text{GRAPHZUSAMMENHANG} \\in P \\implies A \\in P, \\text{NP}, \\text{coNP}$, entscheidbar, semi-e. (auch NP/entsch./semi-e. aus (1)).',
      '**$B$:** Aus (1) $\\text{HP} \\le_p B \\implies$ NP-schwer; aus (3) $B \\le_p \\text{HS} \\in \\text{NP} \\implies$ in NP, entscheidbar, semi-e.',
      '**$C$:** Aus (2) $H_\\varepsilon \\le_m C \\implies$ unentscheidbar; aus (4) $C \\le_m H \\implies$ semi-entscheidbar.',
      '**$D$:** Aus (2) $\\text{UNSAT} \\le_p D \\le_p \\text{coDS} \\implies$ coNP-vollständig (in coNP, coNP-schwer, entscheidbar, semi-e.).',
      '**$E$:** Aus (3) $\\text{HS} \\le_p E \\implies$ NP-schwer; aus (2) $\\text{coDS} \\le_p E \\implies$ coNP-schwer; aus (2) $E \\le_m H_\\varepsilon \\implies$ semi-entscheidbar.',
    ],
    solutionTable: {
      headers: ['Problem', 'in P', 'in NP', 'NP-schwer', 'in coNP', 'coNP-schwer', 'entsch.', 'semi-e.', 'unentsch.'],
      rows: [
        ['A', 'J (4)', 'J (1 ∨ 4)', '–', 'J (4)', '–', 'J (1 ∨ 4)', 'J (1 ∨ 4)', '–'],
        ['B', '–', 'J (3)', 'J (1)', '–', '–', 'J (3)', 'J (3)', '–'],
        ['C', '–', '–', '–', '–', '–', '–', 'J (4)', 'J (2)'],
        ['D', '–', '–', '–', 'J (2)', 'J (2)', 'J (2)', 'J (2)', '–'],
        ['E', '–', '–', 'J (3)', '–', 'J (2)', '–', 'J (2)', '–'],
      ],
    },
    commonPitfalls: [
      'Aus $A \\in P$ folgt automatisch $A \\in \\text{NP} \\cap \\text{coNP}$ — die Spalte `in coNP` für $A$ wird in Klausuren sehr oft vergessen!',
    ],
  },
  {
    id: 'cls-orig-9',
    title: '3/2-Approximation für $\\Delta$-TSP (Christofides-Serdyukov-Algorithmus)',
    topic: 'Approximationsalgorithmen (VL-16)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Wir betrachten das metrische Traveling-Salesperson-Problem (**$\\Delta$-TSP**).\n\n1. Beschreiben Sie den **Christofides-Serdyukov-Algorithmus**.\n2. Beweisen Sie, dass der Algorithmus in polynomieller Zeit eine **$\\frac{3}{2}$-Approximation** liefert.',
    hints: [
      'Kombiniere einen minimalen Spannbaum $T$ mit einem kostenminimalen perfekten Matching $M$ auf den Knoten **ungeraden Grades** in $T$!',
      'Zeige $c(T) \\le \\text{OPT}$ und $c(M) \\le \\frac{1}{2}\\text{OPT}$ (indem du eine optimale Tour $C^*$ auf $S$ abkürzt und abwechselnd in zwei Matchings $M_1, M_2$ zerlegst!).',
    ],
    solutionSteps: [
      '**1. Algorithmus (Christofides-Serdyukov):**\n1. Berechne einen minimalen Spannbaum (MST) $T$ des vollständigen Distanzgraphen.\n2. Bestimme die Menge $S \\subseteq V$ aller Knoten mit **ungeradem Grad** in $T$. (Nach dem Handschlaglemma $\\sum_{v \\in V} \\deg_T(v) = 2|E_T|$ ist $|S|$ stets **gerade**!)\n3. Berechne ein **kostenminimales perfektes Matching** $M$ auf dem von $S$ induzierten vollständigen Teilgraphen (in Polyzeit via Edmonds-Algorithmus).\n4. Bilde den Multigraphen $H_{\\text{Euler}} := T \\cup M$: Da jeder Knoten in $S$ eine zusätzliche Kante erhält, haben nun *alle* Knoten geraden Grad $\\implies$ finde eine Eulertour.\n5. Kürze doppelt besuchte Knoten durch direkte Kanten ab (**Shortcutting**) zu einer Hamilton-Tour $H$.',
      '**2. Analyse der Approximationsgüte:**\n- **MST-Schranke:** Löscht man eine beliebige Kante aus einer optimalen TSP-Tour $C^*$, entsteht ein Spannbaum $T^*$, also $c(T) \\le c(T^*) \\le c(C^*) = \\text{OPT}$.\n- **Matching-Schranke:** Kürze $C^*$ auf die Teilmenge $S$ ab zu einer Rundreise $C_S$ auf $S$. Wegen der Dreiecksungleichung gilt $c(C_S) \\le c(C^*) = \\text{OPT}$. Da $|S|$ gerade ist, zerfällt $C_S$ durch abwechselnde Kantenfärbung in zwei disjunkte perfekte Matchings $M_1, M_2$ auf $S$ mit $c(M_1) + c(M_2) = c(C_S) \\le \\text{OPT}$. Da $M$ minimal ist, gilt:\n$$c(M) \\le \\min\\{c(M_1), c(M_2)\\} \\le \\frac{1}{2}\\bigl(c(M_1) + c(M_2)\\bigr) \\le \\frac{1}{2}\\text{OPT}.$$\n- **Gesamt (Shortcutting via Dreiecksungleichung):**\n$$c(H) \\le c(T \\cup M) = c(T) + c(M) \\le \\text{OPT} + \\frac{1}{2}\\text{OPT} = \\frac{3}{2}\\text{OPT}.$$',
    ],
    commonPitfalls: [
      'Unbedingt kurz begründen, warum $|S|$ **gerade** ist (Handschlaglemma) — sonst würde gar kein perfektes Matching auf $S$ existieren!',
    ],
  },
  {
    id: 'cls-orig-10',
    title: '2-Approximation für gewichtetes VERTEX COVER (LP-Rundung)',
    topic: 'Approximationsalgorithmen (VL-16)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Wir betrachten das **gewichtete Vertex-Cover-Minimierungsproblem** (Graph $G = (V, E)$, Knotengewichte $w : V \\to \\mathbb{N}$).\n\n1. Formulieren Sie die **LP-Relaxation** des Problems.\n2. Beschreiben Sie den **deterministischen Rundungsalgorithmus** und beweisen Sie Zulässigkeit sowie die **2-Approximationsgüte**.',
    hints: [
      'Relaxiere $x_v \\in \\{0, 1\\}$ zu $0 \\le x_v \\le 1$ mit Kantenbedingung $x_u + x_v \\ge 1$, und runde alle Knoten mit $x^*_v \\ge \\frac{1}{2}$ auf $1$!',
    ],
    solutionSteps: [
      '**1. LP-Relaxation:**\n$$\\min \\sum_{v \\in V} w(v) \\cdot x_v \\quad \\text{u. d. N.} \\quad x_u + x_v \\ge 1 \\;\\; \\forall \\{u, v\\} \\in E, \\qquad 0 \\le x_v \\le 1 \\;\\; \\forall v \\in V.$$',
      '**2. Rundungsalgorithmus:**\n1. Löse das lineare Programm in polynomieller Zeit (z. B. Ellipsoid-/Innere-Punkte-Verfahren) und erhalte eine optimale fraktionale Lösung $x^*$.\n2. Gib $C := \\{v \\in V \\mid x^*_v \\ge \\tfrac{1}{2}\\}$ als Vertex Cover zurück.',
      '**3. Beweis (Zulässigkeit & 2-Approximation):**\n- **Zulässigkeit:** Für jede Kante $\\{u, v\\} \\in E$ gilt $x^*_u + x^*_v \\ge 1$, also muss $\\max(x^*_u, x^*_v) \\ge \\frac{1}{2}$ gelten $\\implies u \\in C \\lor v \\in C$.\n- **Approximationsgüte:** Da jede ganzzahlige optimale Lösung zulässig für das LP ist, gilt $\\text{OPT}_{\\text{LP}} = \\sum_{v \\in V} w(v) x^*_v \\le \\text{OPT}$. Für alle $v \\in C$ gilt $1 \\le 2 x^*_v$ (und für $v \\notin C$ gilt $0 \\le 2 x^*_v$), also:\n$$w(C) = \\sum_{v \\in C} w(v) \\le \\sum_{v \\in C} w(v) \\cdot 2 x^*_v \\le 2 \\sum_{v \\in V} w(v) x^*_v = 2 \\cdot \\text{OPT}_{\\text{LP}} \\le 2 \\cdot \\text{OPT}.$$',
    ],
    commonPitfalls: [
      'Die Matching-Heuristik aus VL-16 funktioniert nur für **ungewichtetes** Vertex Cover — für **gewichtetes** Vertex Cover wird die LP-Rundung benötigt!',
    ],
  },
];
