import type { WikiArticle } from './types';

export const BUK_WIKI_PART_1: WikiArticle[] = [
  {
    slug: 'buk-tm-ram',
    title: 'Turingmaschinen, Gödelnummern & Registermaschine (RAM)',
    moduleId: 'buk',
    category: 'grundlagen',
    categoryLabel: 'Grundlagen & Rechnermodelle',
    summary:
      'Turingmaschinen (TM) und Registermaschinen (RAM) bilden die formalen Berechnungsmodelle der Vorlesung. Beide Modelle sind polynomiell äquivalent (im logarithmischen Kostenmaß) und definieren über die Church-Turing-These den formalen Berechenbarkeitsbegriff.',
    tags: ['TM', 'RAM', 'Gödelnummer', 'Kostenmaß', 'Church-Turing'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-01 bis VL-03 (Skript Kap. 1)' },
      { label: 'TM-Tupel', value: '$(Q, \\Sigma, \\Gamma, B, q_0, \\bar{q}, \\delta)$' },
      { label: 'Sprache $G$', value: 'Alle gültigen Gödelnummern (entscheidbar!)' },
      { label: 'Simulation', value: '$k$-Band $\\to$ 1-Band: $\\mathcal{O}(T^2)$; TM $\\leftrightarrow$ RAM (log): poly.' },
    ],
    sections: [
      {
        heading: 'Deterministische 1-Band-Turingmaschine & Gödelnummern',
        body: [
          'Eine deterministische 1-Band-Turingmaschine ist ein 7-Tupel $M = (Q, \\Sigma, \\Gamma, B, q_0, \\bar{q}, \\delta)$ mit Bandalphabet $\\Gamma \\supseteq \\Sigma \\cup \\{B\\}$ und Übergangsfunktion $\\delta : (Q \\setminus \\{\\bar{q}\\}) \\times \\Gamma \\to Q \\times \\Gamma \\times \\{L, R, N\\}$.',
          'Jede Turingmaschine $M$ lässt sich eindeutig und präfixfrei als Binärwort $\\langle M \\rangle \\in \\{0, 1\\}^*$ kodieren (**Gödelnummer**). Die Sprache $G = \\{\\langle M \\rangle \\mid M \\text{ ist eine TM}\\}$ ist **entscheidbar**, und die **universelle TM** $U$ simuliert auf Eingabe $\\langle M \\rangle w$ exakt $M(w)$.',
        ],
      },
      {
        heading: 'Registermaschine (RAM) & die beiden Kostenmaße',
        body: [
          'Eine RAM arbeitet mit einem Akkumulator $c(0)$ und beliebig vielen Registern $c(1), c(2), \\dots \\in \\mathbb{N}_0$ über Befehle wie `LOAD`, `CLOAD`, `STORE`, `ADD`, `SUB`, `MULT`, `DIV`, `IF C(0) = 0 THEN GOTO`.',
        ],
        table: {
          headers: ['Kostenmaß', 'Definition (Prof. Hoefer)', 'Typisches Beispiel'],
          rows: [
            ['Uniformes Kostenmaß', 'Jeder Rechenschritt zählt als $1$ Zeiteinheit.', 'Berechnung von $2^n$ (Schleife $n$-mal): $\\Theta(n)$'],
            ['Logarithmisches Kostenmaß', 'Kosten eines Schrittes sind proportional zur **binären Länge** ($\\approx \\log_2$) der Zahlen in den angesprochenen Registern.', 'Berechnung von $2^n$: in Runde $i$ hat $2^i$ Länge $\\Theta(i)$, gesamt $\\sum_{i=1}^n \\Theta(i) = \\Theta(n^2)$'],
          ],
        },
      },
      {
        heading: 'Konfigurationsschranken & Church-Turing-These',
        body: [
          'Benutzt eine deterministische 1-Band-TM auf Eingabe der Länge $n$ höchstens $s(n)$ Bandzellen, gibt es höchstens $|Q| \\cdot |\\Gamma|^{s(n)} \\cdot s(n)$ verschiedene Konfigurationen. Da eine wiederholte Konfiguration bei einer DTM eine Endlosschleife erzwingt, terminiert $M$ — falls überhaupt — nach spätestens dieser Schrittzahl.',
          '**Church-Turing-These:** Intuitiv berechenbar $\\iff$ Turing-berechenbar (keine mathematisch beweisbare Aussage, da „intuitiv“ nicht formal definiert ist).',
        ],
      },
    ],
    example: {
      title: 'Klausur-Rechenbeispiel: RAM-Laufzeit für $2^n$ (Minitest 1)',
      steps: [
        'Schleife läuft $n$-mal und verdoppelt in jedem Schritt Register $c(2)$ (`CMULT 2`).',
        '**Uniform:** Konstant viele Befehle pro Durchlauf $\\implies \\mathcal{O}(n)$.',
        '**Logarithmisch:** Register $c(1) \\le n$ verursacht $\\mathcal{O}(\\log n)$ pro Schritt; Register $c(2) = 2^i$ im $i$-ten Schritt hat Binärlänge $\\Theta(i)$. Aufsummiert: $\\sum_{i=1}^n (\\mathcal{O}(\\log n) + \\Theta(i)) = \\Theta(n^2)$.',
      ],
    },
    examTips: [
      'Bei RAM-Aufgaben immer klar angeben, in welcher Variable ($n$ als Zahlenwert vs. Bitlänge $\\log n$) die Laufzeit angegeben wird!',
      'Merke die exakte Formulierung der beiden Kostenmaße — diese wird regelmäßig als 6-Punkte-Wissensfrage (z. B. WS 25/26 PT1 A2c) abgefragt.',
    ],
    relatedSlugs: ['buk-unentscheidbarkeit-diagonalisierung', 'buk-loop-while-ackermann'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_tm_ram', label: 'TM, RAM & Diagonalisierung üben' },
      { moduleId: 'buk', taskId: 'buk_knowledge', label: 'Wissensfragen üben' },
    ],
  },
  {
    slug: 'buk-unentscheidbarkeit-diagonalisierung',
    title: 'Abzählbarkeit, Diagonalisierung & Halteprobleme',
    moduleId: 'buk',
    category: 'berechenbarkeit',
    categoryLabel: 'Berechenbarkeit & Unentscheidbarkeit',
    summary:
      'Es gibt nur abzählbar viele Turingmaschinen, aber überabzählbar viele Sprachen. Über Cantors Diagonalisierung erhält man konkrete unentscheidbare Probleme wie die Diagonalsprache $D$, das allgemeine Halteproblem $H$, $H_\\varepsilon$ und $H_{\\text{tot}}$.',
    tags: ['Diagonalisierung', 'Abzählbarkeit', 'Halteproblem', 'Diagonalsprache'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-04 & VL-05 (Skript Kap. 2.1)' },
      { label: 'Diagonalsprache', value: '$D = \\{\\langle M \\rangle \\mid M \\text{ akz. } \\langle M \\rangle \\text{ nicht}\\}$' },
      { label: 'Halteproblem', value: '$H = \\{\\langle M \\rangle w \\mid M \\text{ hält auf } w\\}$' },
      { label: '$\\varepsilon$-Halteproblem', value: '$H_\\varepsilon = \\{\\langle M \\rangle \\mid M \\text{ hält auf } \\varepsilon\\}$' },
    ],
    sections: [
      {
        heading: 'Abzählbarkeit & Existenz unentscheidbarer Sprachen',
        body: [
          'Eine Menge $M$ heißt **abzählbar**, wenn $M = \\emptyset$ oder eine surjektive Abbildung $c : \\mathbb{N} \\to M$ existiert. $\\{0, 1\\}^*$ und damit die Menge aller Gödelnummern (aller TMs) ist abzählbar.',
          'Die Potenzmenge $\\mathcal{P}(\\mathbb{N})$ (und damit die Menge aller Sprachen $\\mathcal{P}(\\{0, 1\\}^*)$) ist per **Cantor-Diagonalisierung** überabzählbar. Folglich existieren überabzählbar viele unentscheidbare Sprachen.',
        ],
      },
      {
        heading: 'Diagonalisierungs-Schema (Standard in Hoefer-Klausuren)',
        body: [
          'Um für eine Sprache wie $L_b = \\{(10)^i \\mid M_i \\text{ akzeptiert } (10)^i \\text{ nicht}\\}$ direkt per Diagonalisierung Unentscheidbarkeit zu zeigen, befolge exakt diese 4 Schritte:',
          '1. **Widerspruchsannahme:** Angenommen, $L_b$ wird von einer TM $M$ entschieden ($L(M) = L_b$ und $M$ hält immer).',
          '2. **Index wählen:** Da alle TMs in der kanonischen Aufzählung vorkommen, existiert ein $j \\in \\mathbb{N}$ mit $M = M_j$.',
          '3. **Fall 1 ($(10)^j \\in L_b$):** Nach Def. von $L_b$ akzeptiert $M_j$ das Wort $(10)^j$ nicht $\\implies (10)^j \\notin L(M_j) = L_b$ (Widerspruch!).',
          '4. **Fall 2 ($(10)^j \\notin L_b$):** Da $(10)^j$ die Form $(10)^i$ hat, akzeptiert $M_j$ nach Def. von $L_b$ das Wort $(10)^j \\implies (10)^j \\in L(M_j) = L_b$ (Widerspruch!).',
        ],
      },
      {
        heading: 'Überblick über die vier Standard-Halteprobleme',
        body: [
          'Die vier zentralen unentscheidbaren Sprachen der Vorlesung unterscheiden sich in ihrer Semi-Entscheidbarkeit:',
        ],
        table: {
          headers: ['Sprache', 'Definition', 'Semi-entsch.?', 'Komplement semi-e.?'],
          rows: [
            ['$D$', '$\\{\\langle M \\rangle \\mid M \\text{ akz. } \\langle M \\rangle \\text{ nicht}\\}$', 'Nein', 'Ja ($\\overline{D}$)'],
            ['$H$', '$\\{\\langle M \\rangle w \\mid M \\text{ hält auf } w\\}$', 'Ja', 'Nein ($\\overline{H}$)'],
            ['$H_\\varepsilon$', '$\\{\\langle M \\rangle \\mid M \\text{ hält auf } \\varepsilon\\}$', 'Ja', 'Nein ($\\overline{H_\\varepsilon}$)'],
            ['$H_{\\text{tot}}$', '$\\{\\langle M \\rangle \\mid \\forall w : M \\text{ hält auf } w\\}$', 'Nein', 'Nein ($\\overline{H_{\\text{tot}}}$)'],
          ],
        },
      },
    ],
    examTips: [
      'Achte bei Diagonalisierungsbeweisen in Fall 2 darauf, dass das gewählte Diagonalwort tatsächlich die syntaktische Form der Sprache besitzt (z. B. $(10)^j$ bzw. $(01)^j$).',
      'Für $D \\implies H$ per Unterprogrammtechnik darf man $M$ auf $\\langle M \\rangle$ **erst** simulieren, nachdem $M_H(\\langle M \\rangle \\langle M \\rangle)$ „hält“ gemeldet hat!',
    ],
    relatedSlugs: ['buk-satz-von-rice', 'buk-reduktionen-semi-entscheidbarkeit'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_tm_ram', label: 'Diagonalisierung üben' },
      { moduleId: 'buk', taskId: 'buk_proof_reductions', label: 'Halteproblem-Reduktionen üben' },
    ],
  },
  {
    slug: 'buk-satz-von-rice',
    title: 'Der Satz von Rice (4-Schritte-Kochrezept & Klausurfallen)',
    moduleId: 'buk',
    category: 'berechenbarkeit',
    categoryLabel: 'Berechenbarkeit & Unentscheidbarkeit',
    summary:
      'Der Satz von Rice ist das wichtigste Werkzeug für Unentscheidbarkeitsbeweise in Prof. Hoefers Klausuren: Jede nicht-triviale semantische Eigenschaft von Turingmaschinen ist unentscheidbar.',
    tags: ['Satz von Rice', 'Semantische Eigenschaft', 'Unentscheidbarkeit', 'Kochrezept'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-05 (Skript Satz 2.15)' },
      { label: 'Menge $\\mathcal{R}$', value: '$\\{f : \\Sigma^* \\to \\Sigma^* \\cup \\{\\bot\\} \\mid f \\text{ TM-berechenbar}\\}$' },
      { label: 'Voraussetzung', value: '$\\emptyset \\subsetneq S \\subsetneq \\mathcal{R}$ (also $S \\neq \\emptyset$ und $S \\neq \\mathcal{R}$)' },
      { label: 'Aussage', value: '$L(S) = \\{\\langle M \\rangle \\mid f_M \\in S\\}$ ist unentscheidbar' },
    ],
    sections: [
      {
        heading: 'Formale Aussage & 4-Schritte-Kochrezept (Prof. Hoefer)',
        body: [
          'Sei $\\mathcal{R}$ die Menge aller von Turingmaschinen berechenbaren (partiellen) Funktionen $f : \\{0, 1\\}^* \\to \\{0, 1\\}^* \\cup \\{\\bot\\}$. Ist $S \\subseteq \\mathcal{R}$ mit $S \\neq \\emptyset$ und $S \\neq \\mathcal{R}$, so ist $L(S) = \\{\\langle M \\rangle \\mid M \\text{ berechnet eine Funktion aus } S\\}$ **nicht entscheidbar**.',
          '**Das 4-Schritte-Schema für volle Punktzahl in der Klausur:**',
          '1. **Definiere $S \\subseteq \\mathcal{R}$** präzise über Funktionswerte $f(w) = 1$ (akzeptiert), $f(w) \\neq 1$ (akzeptiert nicht, also $0$ oder $\\bot$) bzw. $f(w) = \\bot$ (hält nicht).',
          '2. **Zeige explizit $L(S) = L$** durch Umformung: $L(S) = \\{\\langle M \\rangle \\mid M \\text{ berechnet ein } f \\in S\\} = \\dots = L$.',
          '3. **Zeige $S \\neq \\emptyset$** durch Angabe einer konkreten TM (z. B. TM, die alle Eingaben akzeptiert / verwirft / nie hält), deren berechnete Funktion in $S$ liegt.',
          '4. **Zeige $S \\neq \\mathcal{R}$** durch Angabe einer konkreten TM, deren berechnete Funktion *nicht* in $S$ liegt.',
        ],
      },
      {
        heading: 'Die 4 häufigsten Klausurfallen beim Satz von Rice',
        body: [
          'Prof. Hoefer baut in fast jeder Klausur gezielt Fangfragen rund um Rice ein:',
        ],
        table: {
          headers: ['Falle', 'Beispiel aus Altklausuren', 'Richtige Reaktion'],
          rows: [
            ['$L = \\emptyset$ (leer!)', '$\\{\\langle M \\rangle \\mid M \\text{ entscheidet PCP}\\}$', '**Entscheidbar!** Es gibt keine solche TM $\\implies S = \\emptyset$.'],
            ['$L = G$ (alle TMs!)', '$L_\\emptyset = \\{\\langle M \\rangle \\mid \\emptyset \\subseteq L(M)\\}$', '**Entscheidbar!** Jede TM erfüllt das $\\implies S = \\mathcal{R}$, $L = G$.'],
            ['$f(w) = 0$ statt $f(w) \\neq 1$', '$\\{\\langle M \\rangle \\mid M \\text{ akz. nur } |w| \\le 42\\}$', 'Nicht-Akzeptieren heißt $f(w) \\neq 1$ (inkl. $\\bot$!), nicht $f(w) = 0$!'],
            ['Keine einzelne TM / syntaktisch', '$\\{\\langle M \\rangle w \\mid M \\text{ akz. } w\\}$ oder „hat 17 Zustände“', 'Rice gilt nicht! Bei $\\langle M \\rangle w$ Unterprogrammtechnik nutzen; syntaktische Eigenschaften sind oft entscheidbar.'],
          ],
        },
      },
    ],
    example: {
      title: 'Musterbeweis: $L = \\{\\langle M \\rangle \\mid |L(M)| \\text{ ist ungerade und endlich}\\}$ (WS 24/25 PT1)',
      steps: [
        '1. Definiere $S := \\{f \\in \\mathcal{R} \\mid |\\{w \\in \\Sigma^* \\mid f(w) = 1\\}| \\text{ ist endlich und ungerade}\\}$.',
        '2. $L(S) = \\{\\langle M \\rangle \\mid f_M \\in S\\} = \\{\\langle M \\rangle \\mid |L(M)| \\text{ ist endlich und ungerade}\\} = L$.',
        '3. $S \\neq \\emptyset$: Die TM, die genau $\\varepsilon$ akzeptiert ($|L(M)| = 1$), berechnet eine Funktion in $S$.',
        '4. $S \\neq \\mathcal{R}$: Die TM, die alle Eingaben verwirft ($|L(M)| = 0$, gerade), berechnet eine Funktion außerhalb von $S$.',
        'Nach dem Satz von Rice ist $L$ unentscheidbar.',
      ],
    },
    examTips: [
      'Prüfe bei *jeder* Rice-Aufgabe zuerst: „Kann $S = \\emptyset$ oder $S = \\mathcal{R}$ sein?“ (Fast immer versteckt sich in Teil (a) oder (c) ein entscheidbarer Sonderfall!)',
      'Vergiss niemals den Unterschied zwischen **Verwerfen** ($f(w) = 0$), **Nicht-Halten** ($f(w) = \\bot$) und **Nicht-Akzeptieren** ($f(w) \\neq 1$).',
    ],
    relatedSlugs: ['buk-unentscheidbarkeit-diagonalisierung', 'buk-reduktionen-semi-entscheidbarkeit'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_rice', label: 'Satz von Rice Beweissammlung üben' },
      { moduleId: 'buk', taskId: 'buk_knowledge', label: 'Wissensfragen üben' },
    ],
  },
  {
    slug: 'buk-reduktionen-semi-entscheidbarkeit',
    title: 'Many-One-Reduktionen (≤ₘ), Unterprogrammtechnik & Semi-Entscheidbarkeit',
    moduleId: 'buk',
    category: 'berechenbarkeit',
    categoryLabel: 'Berechenbarkeit & Unentscheidbarkeit',
    summary:
      'Wo der Satz von Rice nicht greift (z. B. bei Paaren $\\langle M \\rangle w$, Semi-Entscheidbarkeit oder Nicht-TM-Problemen), liefern Many-One-Reduktionen ($\\le_m$), Unterprogrammtechnik, Dovetailing und der Satz von Post exakte Beweise.',
    tags: ['Reduktion', 'Unterprogrammtechnik', 'Semi-Entscheidbarkeit', 'Aufzähler', 'Satz von Post'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-06 & VL-07 (Skript Kap. 2.2–2.3)' },
      { label: 'Reduktion $A \\le_m B$', value: '$\\exists f$ total ber.: $x \\in A \\iff f(x) \\in B$' },
      { label: 'Satz von Post', value: '$L$ entsch. $\\iff L$ und $\\overline{L}$ semi-entsch.' },
      { label: 'Äquivalenz', value: 'Semi-entscheidbar $\\iff$ rekursiv aufzählbar' },
    ],
    sections: [
      {
        heading: 'Semi-Entscheidbarkeit, Aufzähler & Dovetailing',
        body: [
          'Eine Sprache $L$ ist **semi-entscheidbar**, wenn es eine TM gibt, die für alle $w \\in L$ hält und akzeptiert, und für $w \\notin L$ entweder verwirft oder nicht terminiert. Dies ist äquivalent dazu, dass $L$ **rekursiv aufzählbar** ist (es existiert ein Aufzähler für $L$).',
          '**Wichtiger Satz (WS 25/26 PT1 A2e):** Ein **kanonischer Aufzähler** (streng aufsteigende Ausgabe) existiert genau für die **entscheidbaren** Sprachen — nicht für beliebige rekursiv aufzählbare Sprachen!',
          '**Dovetailing-Trick:** Um zu prüfen, ob *mindestens ein* Wort $w_i$ von $M$ akzeptiert wird (z. B. „$M$ akzeptiert ein Palindrom“), simuliere in Runde $k = 1, 2, \\dots$ die TM $M$ auf den ersten $k$ Wörtern jeweils für höchstens $k$ Schritte. So blockiert keine Endlosschleife!',
        ],
      },
      {
        heading: 'Abschlusseigenschaften im Vergleich',
        body: [
          'Die Komplementbildung ist der entscheidende Unterschied zwischen entscheidbaren und semi-entscheidbaren Sprachen:',
        ],
        table: {
          headers: ['Operation', 'Entscheidbar', 'Semi-entscheidbar (r.a.)'],
          rows: [
            ['Vereinigung $L_1 \\cup L_2$', 'Ja', 'Ja (parallele Simulation)'],
            ['Schnitt $L_1 \\cap L_2$', 'Ja', 'Ja (sequenzielle Simulation)'],
            ['Konkatenation $L_1 \\cdot L_2$ & $L^*$', 'Ja', 'Ja (Dovetailing über Zerlegungen)'],
            ['Komplement $\\overline{L}$', 'Ja', '**NEIN!** (Gegenbeispiel: $H$ vs. $\\overline{H}$)'] ,
          ],
        },
      },
      {
        heading: 'Many-One-Reduktionen ($\\le_m$) & Unterprogrammtechnik',
        body: [
          'Es gilt $A \\le_m B$, wenn eine **totale berechenbare** Funktion $f$ existiert mit $x \\in A \\iff f(x) \\in B$. Die Relation $\\le_m$ ist transitiv und komplement-erhaltend ($A \\le_m B \\implies \\overline{A} \\le_m \\overline{B}$).',
          '**Vererbung:** Ist $B$ entscheidbar (bzw. semi-entscheidbar), so auch $A$. Umgekehrt: Ist $A$ unentscheidbar (bzw. nicht semi-entscheidbar), so auch $B$.',
        ],
      },
    ],
    examTips: [
      'Bei Reduktionen von/auf Gödelnummern-Sprachen ($H, H_\\varepsilon, H_{\\text{tot}}$) niemals vergessen, ungültige Eingaben ($x \\notin G$) auf eine feste NEIN-Instanz (bzw. bei $\\overline{H_\\varepsilon}$ auf eine feste JA-Instanz!) abzubilden.',
      'Um „$\\overline{L}$ ist nicht semi-entscheidbar“ zu zeigen, reicht oft der Satz von Post: Zeige (1) $L$ ist semi-entscheidbar und (2) $L$ ist unentscheidbar (z. B. per Rice) $\\implies \\overline{L}$ kann nicht semi-entscheidbar sein!',
    ],
    relatedSlugs: ['buk-satz-von-rice', 'buk-pcp-klassische-probleme', 'buk-approximation-conp-pspace'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_reductions', label: 'Reduktionen & Semi-Entsch. üben' },
    ],
  },
  {
    slug: 'buk-pcp-klassische-probleme',
    title: 'Postsches Korrespondenzproblem (PCP) & klassische unentscheidbare Probleme',
    moduleId: 'buk',
    category: 'berechenbarkeit',
    categoryLabel: 'Berechenbarkeit & Unentscheidbarkeit',
    summary:
      'Das Postsche Korrespondenzproblem (PCP) beweist, dass Unentscheidbarkeit nicht nur bei Turingmaschinen auftritt, sondern auch bei rein kombinatorischen Wortproblemen, kontextfreien Grammatiken, Polynomgleichungen und Integration.',
    tags: ['PCP', 'MPCP', 'CFG', 'Hilbert 10', 'Richardson'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-07 & VL-08 (Skript Kap. 2.4)' },
      { label: 'PCP-Status', value: 'Unentscheidbar, aber semi-entscheidbar (r.a.)' },
      { label: 'Unäres PCP', value: 'Entscheidbar! ($|\\Sigma| = 1$)' },
      { label: 'Binäres PCP', value: 'Unentscheidbar! ($|\\Sigma| \\ge 2$)' },
    ],
    sections: [
      {
        heading: 'Formale Definition des PCP & MPCP',
        body: [
          'Eine **PCP-Instanz** besteht aus einer endlichen Menge von Dominos $K = \\left\\{\\binom{x_1}{y_1}, \\dots, \\binom{x_k}{y_k}\\right\\}$ mit nichtleeren Wörtern $x_i, y_i \\in \\Sigma^+$. Gesucht ist eine **nichtleere** Indexfolge $(i_1, \\dots, i_n) \\in \\{1, \\dots, k\\}^n$ ($n \\ge 1$, Wiederholungen erlaubt) mit $x_{i_1} \\cdots x_{i_n} = y_{i_1} \\cdots y_{i_n}$.',
          'Beim **Modifizierten PCP (MPCP)** muss die Folge mit Domino $1$ beginnen ($i_1 = 1$). Die Reduktionskette der Vorlesung lautet $H \\le_m \\text{MPCP} \\le_m \\text{PCP}$.',
        ],
      },
      {
        heading: 'Entscheidbarkeit für kontextfreie Grammatiken & klassische Sätze',
        body: [
          'Über das PCP zeigt man die Unentscheidbarkeit zahlreicher Probleme für kontextfreie Grammatiken (CFG), indem man $G_1$ für $x_{i_1}\\cdots x_{i_n} a_{i_n} \\cdots a_{i_1}$ und $G_2$ für $y_{i_1}\\cdots y_{i_n} a_{i_n} \\cdots a_{i_1}$ baut:',
        ],
        table: {
          headers: ['Problem / Satz', 'Entscheidbar?', 'Kernidee / Beweis'],
          rows: [
            ['CFG Wort-, Leerheits-, Endlichkeitsproblem', '**Ja**', 'CYK-Algorithmus / Erreichbarkeit von Variablen'],
            ['CFG Schnitt, Äquivalenz, Universalität, Ambiguität', '**Nein**', 'Reduktion von $\\text{PCP}$ (mit Index-Symbolen $a_i$)'],
            ['Hilberts 10. Problem (Diophantische Gleichungen)', '**Nein**', 'MRDP-Theorem (Matiyasevich 1970)'],
            ['Satz von Richardson (Elementare Stammfunktion)', '**Nein**', 'Reduktion vom Halteproblem'],
          ],
        },
      },
    ],
    examTips: [
      'In der formalen PCP-Definition unbedingt erwähnen: (1) Wörter $x_i, y_i$ sind **nichtleer**, (2) die gesuchte Indexfolge ist **nichtleer** ($n \\ge 1$), und (3) Dominos dürfen **wiederholt** werden!',
      'Merkregel: $\\text{PCP} \\notin \\text{EXPTIME}$ (weil unentscheidbar!), aber $\\text{PCP}$ ist **rekursiv aufzählbar** (alle endlichen Indexfolgen nach Länge $n = 1, 2, \\dots$ testen).',
    ],
    relatedSlugs: ['buk-reduktionen-semi-entscheidbarkeit', 'buk-p-np-verifizierer'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_pcp', label: 'PCP & CFG Beweissammlung üben' },
    ],
  },
  {
    slug: 'buk-loop-while-ackermann',
    title: 'LOOP, WHILE, Ackermann-Funktion & Wachstumslemma',
    moduleId: 'buk',
    category: 'turing_maechtigkeit',
    categoryLabel: 'Turing-Mächtigkeit',
    summary:
      'WHILE-Programme sind exakt Turing-mächtig (sogar schon 1-WHILE!), während LOOP-Programme stets terminieren und über das Wachstumslemma $F_P(n) < A(m_P, n)$ strikt durch die Ackermann-Funktion majorisiert werden.',
    tags: ['LOOP', 'WHILE', 'Ackermann', 'Wachstumslemma', 'Turing-Mächtigkeit'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-09 & VL-10 (Skript Kap. 2.5)' },
      { label: 'Ackermann', value: '$A(0, n) = n+1,\\; A(m+1, 0) = A(m, 1),\\; A(m+1, n+1) = A(m, A(m+1, n))$' },
      { label: 'VL-10 Regeln', value: 'Zuweisung: $2$; Sequenz: $\\max+1$; LOOP: $+1$' },
      { label: 'Hierarchie', value: '$\\text{EXPTIME} \\subsetneq \\text{LOOP} \\subsetneq \\text{Total} \\subsetneq \\text{WHILE}$' },
    ],
    sections: [
      {
        heading: 'LOOP vs. WHILE & Turing-Mächtigkeit',
        body: [
          '**LOOP-Programme** kennen nur Basiszuweisungen $x_i := x_j + c$ ($c \\in \\{0, 1\\}$), Sequenzen $P_1; P_2$ und `LOOP x_i DO P ENDLOOP` (Schleifenzähler wird vor Eintritt fixiert). Jedes LOOP-Programm terminiert immer.',
          '**WHILE-Programme** ergänzen `WHILE x_i != 0 DO P END`. Bereits **$1\\text{-WHILE}$** (genau eine äußere WHILE-Schleife + LOOP im Rumpf) ist Turing-mächtig (Simulation einer TM / Mini-RAM). Dagegen sind $0\\text{-WHILE}$ ($= \\text{LOOP}$), $\\text{LOOP-A}$ (mit Ackermann-Befehl) und $\\text{WHILE}$ mit Schachtelungstiefe $1$ **nicht** Turing-mächtig!',
        ],
      },
      {
        heading: 'Das Wachstumslemma $F_P(n) < A(m_P, n)$ (VL-10 Klausur-Kochrezept)',
        body: [
          'Um in der Klausur für ein konkretes LOOP-Programm $P$ ein möglichst kleines $m_P$ zu bestimmen, nutzt man die Induktionsregeln aus **VL-10 (Folie 34)**:',
        ],
        table: {
          headers: ['Programmkonstrukt', 'Regel für $m_P$ (VL-10)', 'Wichtiger Hinweis'],
          rows: [
            ['Basiszuweisung $x_i := x_j + c$ ($c \\in \\{0, 1\\}$)', '$m = 2$', 'Wegen $2n + 1 < 2n + 3 = A(2, n)$. Achtung: `x := x + 2` in **zwei** Zuweisungen zerlegen ($m = 3$)!'],
            ['Hintereinanderausführung $P_1; P_2$', '$m = \\max(m_{P_1}, m_{P_2}) + 1$', '**Binär klammern!** 4 Blöcke mit $m=2$ liefern $((2,2)\\to 3); ((2,2)\\to 3) \\to 4$ statt $5$!'],
            ['Schleife `LOOP x_i DO Q ENDLOOP`', '$m = m_Q + 1$', 'In VL-10/Übung/Klausur $+1$ *(Hinweis: im Skript-Beweis steht $+2$ — für die Klausur gilt VL-10!)*'],
          ],
        },
      },
      {
        heading: 'Busy Beaver vs. Lazy Lizard',
        body: [
          'Funktionen wie **Busy Beaver** oder **Tireless Turtle** (maximale Schreiboperationen einer haltenden $k$-Zustands-TM) sind **unberechenbar** (sonst wäre $H_\\varepsilon$ entscheidbar).',
          'Dagegen ist **Lazy Lizard** (maximaler Variablenwert eines $k$-Befehle-**LOOP**-Programms, WS 24/25 PT2 A1d) **Turing-berechenbar**, weil alle endlich vielen $k$-Befehle-LOOP-Programme garantiert terminieren und durchsimuliert werden können!',
        ],
      },
    ],
    examTips: [
      'Achte bei Wachstumslemma-Aufgaben immer auf Konstanten $> 1$ (wie `x0 := x0 + 2`) und klammere Sequenzen binär, um ein *möglichst kleines* $m_P$ zu bekommen!',
      'Prüfe bei Tiernamen-Funktionen (Busy Beaver, Tireless Turtle, Lazy Lizard) immer genau das zugrundeliegende Modell: TMs (können endlos laufen $\\implies$ unberechenbar) vs. LOOP-Programme (terminieren immer $\\implies$ berechenbar!).',
    ],
    relatedSlugs: ['buk-tm-ram', 'buk-p-np-verifizierer'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_loop_while', label: 'LOOP, WHILE & Ackermann üben' },
    ],
  },
];
