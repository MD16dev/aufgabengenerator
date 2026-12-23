import type { WikiArticle } from './types';

export const BUK_WIKI_PART_2: WikiArticle[] = [
  {
    slug: 'buk-p-np-verifizierer',
    title: 'Komplexitätsklassen P, NP & EXPTIME (Zertifikat & Verifizierer)',
    moduleId: 'buk',
    category: 'komplexitaet',
    categoryLabel: 'Komplexitätstheorie (P & NP)',
    summary:
      'P beschreibt deterministisch polynomiell entscheidbare Probleme, NP beschreibt Probleme mit polynomiell überprüfbaren Zertifikaten (äquivalent: polynomiellen NTMs). Zudem zeigt binäre Suche bzw. Selbstreduzierbarkeit, dass Entscheiden, Suchen und Optimieren polynomiell eng zusammenhängen.',
    tags: ['P', 'NP', 'EXPTIME', 'Zertifikat', 'Verifizierer', 'NTM'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-11 & VL-12 (Skript Kap. 3.1–3.3)' },
      { label: 'Klasse P', value: 'DTM in Zeit $p(|x|)$' },
      { label: 'Klasse NP', value: 'NTM in Zeit $p(|x|)$ $\\iff$ poly. Zertifikat & Verifizierer' },
      { label: 'Inklusion', value: '$P \\subseteq \\text{NP} \\subseteq \\text{EXPTIME}$' },
    ],
    sections: [
      {
        heading: 'Zwei äquivalente Definitionen von NP',
        body: [
          '1. **Über NTM:** $L \\in \\text{NP}$, wenn es eine nichtdeterministische TM $M$ mit polynomiell beschränkter Worst-Case-Laufzeit $t_M(n) \\in \\mathcal{O}(n^k)$ gibt, die $L$ erkennt.',
          '2. **Über Zertifikat & Verifizierer (Standard für Klausurbeweise!):** $L \\in \\text{NP}$, wenn ein Polynom $p$ und ein deterministischer Polynomialzeit-Verifizierer $V$ existieren mit:',
          '$$x \\in L \\iff \\exists y \\in \\Sigma^* \\text{ mit } |y| \\le p(|x|) : V \\text{ akzeptiert } \\langle x, y \\rangle.$$',
        ],
      },
      {
        heading: '4-Punkte-Checkliste für „Zeigen Sie $L \\in \\text{NP}$“',
        body: [
          '1. **Zertifikat angeben + Länge begründen:** Kodiere die Lösung explizit (z. B. Bitvektor $z \\in \\{0, 1\\}^{|V|}$ oder Kantenmenge) und begründe, warum $|z|$ polynomiell in der Eingabegröße $|I|$ ist.',
          '2. **Verifizierer Schritt für Schritt:** Erst Syntax von Eingabe & Zertifikat prüfen, dann alle Problembedingungen deterministisch testen.',
          '3. **Polynomielle Laufzeit jedes Schrittes:** Beachte insbesondere, keine exponentiell vielen Objekte (wie „alle Kreise im Graphen“) durchzuprobieren — bei Feedback Vertex Set z. B. stattdessen $G - F$ per DFS auf Azyklizität testen!',
          '4. **Korrektheit:** Kurz festhalten, dass genau für JA-Instanzen ein akzeptiertes Zertifikat existiert.',
        ],
      },
      {
        heading: 'Entscheiden vs. Suchen vs. Optimieren',
        body: [
          'Besitzt ein Entscheidungsproblem (wie SAT oder gewichtetes Dominating Set) einen Polynomialzeitalgorithmus, so lassen sich oft auch der **optimale Zielfunktionswert** (per **binärer Suche** auf $[0, W]$ in $\\mathcal{O}(\\log W) = \\mathcal{O}(|I|)$ Aufrufen!) und eine **konkrete Lösung** (durch schrittweises Fixieren einzelner Variablen/Knoten) in polynomieller Zeit finden.',
        ],
      },
    ],
    examTips: [
      'Achte bei der binären Suche (z. B. WS 25/26 PT1 A3b) darauf zu begründen, warum $\\log W$ polynomiell in $|I|$ ist: Die Gewichte sind binär kodiert, also ist $W \\le |V| \\cdot 2^{|I|}$ und somit $\\log_2 W = \\mathcal{O}(|I|)$!',
      'Niemals *lineare* Suche $k = 0, 1, \\dots, W$ verwenden — die wäre bei binär kodierten Gewichten exponentiell!',
    ],
    relatedSlugs: ['buk-cook-levin-np-vollstaendigkeit', 'buk-zahlenprobleme-stark-np'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_np_membership', label: 'P, NP & Zertifikate üben' },
    ],
  },
  {
    slug: 'buk-cook-levin-np-vollstaendigkeit',
    title: 'Satz von Cook & Levin, NP-Vollständigkeit & Reduktions-Kochrezept',
    moduleId: 'buk',
    category: 'komplexitaet',
    categoryLabel: 'Komplexitätstheorie (P & NP)',
    summary:
      'Der Satz von Cook & Levin (SAT ist NP-vollständig) verankert die gesamte Theorie der NP-Vollständigkeit. Zusammen mit polynomiellen Reduktionen ($\\le_p$) und Karps 21 Problemen entsteht Prof. Hoefers 5-Schritte-Kochrezept für NP-Vollständigkeitsbeweise.',
    tags: ['Cook & Levin', 'SAT', 'NP-vollständig', 'NP-schwer', 'Polynomielle Reduktion'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-13 & VL-14 (Skript Kap. 3.4)' },
      { label: 'Cook & Levin', value: '$\\text{SAT}$ ist NP-vollständig ($\\forall L \\in \\text{NP}: L \\le_p \\text{SAT}$)' },
      { label: 'NP-schwer', value: '$\\forall L \\in \\text{NP} : L \\le_p L^*$' },
      { label: 'NP-vollständig', value: '$L^* \\in \\text{NP}$ **und** $L^*$ NP-schwer' },
    ],
    sections: [
      {
        heading: 'Beweisstruktur von Cook & Levin (Häufige Klausuraufgabe!)',
        body: [
          'Für eine NTM $M = (Q, \\Sigma, \\Gamma, B, q_0, q_{\\text{acc}}, \\delta)$ mit Laufzeit $p(n)$ auf Eingabe $w = w_1 \\dots w_n$ konstruiert man eine KNF-Formel $\\varphi$ über genau **drei Variablentypen**:',
        ],
        table: {
          headers: ['Variable', 'Bedeutung (Prof. Hoefer VL-14)', 'Arbeitsphase'],
          rows: [
            ['$Q(t, q)$', '$M$ ist zum Zeitpunkt $t$ im Zustand $q \\in Q$.', '**Phase A:** Legale Konfiguration zu jedem $t$ (je genau 1 Zustand, 1 Kopfposition, 1 Symbol pro Zelle).'],
            ['$H(t, j)$', 'Lese-/Schreibkopf steht zum Zeitpunkt $t$ auf Zelle $j$.', '**Phase B:** Legalität des Übergangs $t \\to t+1$ (unbesuchte Zellen unverändert, Kopfposition folgt $\\delta$).'],
            ['$B(t, j, a)$', 'In Bandzelle $j$ steht zum Zeitpunkt $t$ das Symbol $a \\in \\Gamma$.', '**Phase C:** Startkonfiguration ($t = 0$: $q_0$, Kopf auf 1, Eingabe $w$, sonst $B$) & Endkonfiguration ($q_{\\text{acc}}$ bei $t = p(n)$).'],
          ],
        },
      },
      {
        heading: 'Prof. Hoefers 5-Schritte-Kochrezept für NP-Vollständigkeit',
        body: [
          'Um zu zeigen, dass ein neues Problem $L$ NP-vollständig ist:',
          '1. **Zeige $L \\in \\text{NP}$** (Zertifikat + deterministischer Polynomialzeit-Verifizierer).',
          '2. **Wähle ein bekanntes NP-vollständiges Problem $L^*$** (z. B. 3-SAT, CLIQUE, IS, VC, HC, COLORING, PARTITION, SUBSET-SUM) und gib seine Definition kurz an.',
          '3. **Konstruktion $f$:** Übersetze eine beliebige Instanz $x$ von $L^*$ in eine Instanz $f(x)$ von $L$ (**Richtung beachten: $L^* \\le_p L$!**).',
          '4. **Polynomielle Laufzeit:** Begründe, dass $f(x)$ in deterministisch polynomieller Zeit berechenbar ist.',
          '5. **Korrektheit (beide Richtungen!):** Zeige (a) $x \\in L^* \\implies f(x) \\in L$ und (b) $f(x) \\in L \\implies x \\in L^*$.',
        ],
      },
      {
        heading: 'Karps wichtigste Reduktionspfade aus der Vorlesung',
        body: [
          'Merke dir diese Standard-Reduktionen für schnelle Klausurideen:',
          '- $\\text{SAT} \\le_p \\text{3-SAT} \\le_p \\text{CLIQUE} \\le_p \\text{IS} \\le_p \\text{VC} \\le_p \\text{FVS}$ (und $\\text{VC} \\le_p \\text{SC}$, $\\text{VC} \\le_p \\text{NUMMERIERUNG}$)',
          '- $\\text{3-SAT} \\le_p \\text{Ger. HK} \\le_p \\text{Unger. HK} \\le_p \\text{TSP}$ (und $\\text{HK} \\le_p \\text{SMALL CYCLE}$)',
          '- $\\text{3-SAT} \\le_p \\text{SUBSET-SUM} \\le_p \\text{PARTITION} \\le_p \\text{KNAPSACK}$ (und $\\text{PARTITION} \\le_p \\text{BIN PACKING}$)',
        ],
      },
    ],
    examTips: [
      'Achte penibel auf die **Richtung** der Reduktion! Um NP-Schwere von $L$ zu zeigen, brauchst du $\\text{Bekannt} \\le_p L$ — die umgekehrte Richtung bringt 0 Punkte!',
      'Bei „genau 1“ in Cook-Levin immer *beide* Klauseltypen angeben: $\\bigvee_j H(t, j)$ (mindestens 1) UND $\\bigwedge_{j < j\'} (\\neg H(t, j) \\lor \\neg H(t, j\'))$ (höchstens 1).',
    ],
    relatedSlugs: ['buk-p-np-verifizierer', 'buk-zahlenprobleme-stark-np'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_np_reductions', label: 'NP-Reduktionen üben' },
      { moduleId: 'buk', taskId: 'buk_proof_np_membership', label: 'Cook-Levin & NP-Zertifikate üben' },
    ],
  },
  {
    slug: 'buk-zahlenprobleme-stark-np',
    title: 'NP-vollständige Zahlprobleme, Pseudo-Polynomiell & Stark NP-schwer',
    moduleId: 'buk',
    category: 'komplexitaet',
    categoryLabel: 'Komplexitätstheorie (P & NP)',
    summary:
      'Zahlen in Eingaben werden binär kodiert ($\\log_2$ Bits). Manche NP-vollständigen Zahlprobleme wie SUBSET-SUM, PARTITION und KNAPSACK sind pseudo-polynomiell lösbar (schwach NP-vollständig), während stark NP-schwere Probleme selbst bei unär kleinen Zahlen NP-schwer bleiben.',
    tags: ['Stark NP-schwer', 'Pseudo-polynomiell', 'Subset-Sum', 'Partition', 'Knapsack', 'Bin Packing'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-15 & VL-16 (Folie 4–5)' },
      { label: 'Pseudo-poly.', value: 'Laufzeit polynomiell in $|I|$ **und** $\\text{Number}(I)$' },
      { label: 'Stark NP-schwer', value: '$\\exists$ Polynom $q$: Restriktion $\\text{Number}(I) \\le q(|I|)$ ist NP-schwer' },
      { label: 'Schlüsselsatz', value: 'Unter $P \\neq \\text{NP}$: stark NP-schwer $\\implies$ **nicht** pseudo-poly.' },
    ],
    sections: [
      {
        heading: 'Formale Definitionen (Klausur-Klassiker!)',
        body: [
          'Sei $\\text{Number}(I)$ der größte in einer Instanz $I$ auftretende Zahlenwert (wobei die Eingabelänge $|I|$ die Binärdarstellung misst, also $\\approx \\log_2(\\text{Number}(I))$).',
          '- **Pseudo-polynomieller Algorithmus:** Laufzeit ist polynomiell in $|I|$ **und** $\\text{Number}(I)$ (entspricht polynomieller Laufzeit bei *unärer* Kodierung der Zahlen).',
          '- **Stark NP-schwer:** Es gibt ein Polynom $q : \\mathbb{N} \\to \\mathbb{N}$, sodass die Restriktion $X_q$ von $X$ auf Instanzen $I$ mit $\\text{Number}(I) \\le q(|I|)$ noch immer **NP-schwer** ist.',
        ],
      },
      {
        heading: 'Übersicht: Stark vs. schwach NP-vollständige Probleme',
        body: [
          'Unter der Annahme $P \\neq \\text{NP}$ schließen sich „stark NP-schwer“ und „pseudo-polynomiell lösbar“ gegenseitig aus:',
        ],
        table: {
          headers: ['Problem', 'Typ', 'Pseudo-polynomiell lösbar?'],
          rows: [
            ['SAT, 3-SAT, CLIQUE, VC, IS, HC, COLORING', '**Stark NP-vollständig** (keine großen Zahlen)', 'Nein (falls $P \\neq \\text{NP}$)'],
            ['TSP, BIN PACKING, 3-PARTITION', '**Stark NP-vollständig** (auch mit kleinen Zahlen schwer!)', 'Nein (falls $P \\neq \\text{NP}$)'],
            ['SUBSET-SUM, PARTITION, KNAPSACK', '**Schwach NP-vollständig**', '**Ja!** (via Dynamische Programmierung, z. B. $\\mathcal{O}(n \\cdot W)$)'],
          ],
        },
      },
    ],
    examTips: [
      'Achtung Fangfrage (WS 24/25 PT1 A4b): Lässt sich jedes *stark* NP-vollständige Problem polynomiell auf jedes *schwach* NP-vollständige Problem reduzieren? **JA!** Denn unter $\\le_p$ sind alle NP-vollständigen Probleme äquivalent — die Reduktion darf dabei bloß exponentiell große Zahlenwerte (mit polynomieller Bitlänge!) erzeugen!',
    ],
    relatedSlugs: ['buk-cook-levin-np-vollstaendigkeit', 'buk-approximation-conp-pspace'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_np_reductions', label: 'Zahlproblem-Reduktionen üben' },
      { moduleId: 'buk', taskId: 'buk_knowledge', label: 'Definitionen üben' },
    ],
  },
  {
    slug: 'buk-approximation-conp-pspace',
    title: 'Approximation, coNP, PSPACE & Reduktionsketten-Tabellen',
    moduleId: 'buk',
    category: 'approximation',
    categoryLabel: 'Approximation & Ausblick',
    summary:
      'Approximationsalgorithmen liefern für NP-schwere Optimierungsprobleme beweisbar gute Lösungen in polynomieller Zeit (z. B. 2-Approx für VC und $\\Delta$-TSP). Zudem komplettieren coNP, PSPACE (Satz von Savitch) und Reduktionsketten-Tabellen das Klausurwissen.',
    tags: ['Approximation', 'coNP', 'PSPACE', 'Savitch', 'Reduktionsketten'],
    infobox: [
      { label: 'Vorlesung', value: 'VL-16 & VL-17' },
      { label: 'VC & $\\Delta$-TSP', value: '2-Approx (Matching bzw. MST); $\\Delta$-TSP: $3/2$ (Christofides)' },
      { label: 'Allg. TSP', value: 'Nicht $\\alpha$-approximierbar für konst. $\\alpha$ (falls $P \\neq \\text{NP}$)' },
      { label: 'Hierarchie', value: '$P \\subseteq \\text{NP}, \\text{coNP} \\subseteq \\text{PSPACE} = \\text{NPSPACE} \\subseteq \\text{EXPTIME}$' },
    ],
    sections: [
      {
        heading: 'Zentrale Approximationsalgorithmen aus VL-16',
        body: [
          'Ein polynomieller Algorithmus $A$ ist eine **$\\alpha$-Approximation** ($\\alpha \\ge 1$) für ein Minimierungsproblem, wenn $A(I) \\le \\alpha \\cdot \\text{OPT}(I)$ für alle Instanzen $I$ gilt (für Maximierung: $A(I) \\ge \\text{OPT}(I)/\\alpha$).',
        ],
        table: {
          headers: ['Problem', 'Algorithmus', 'Güte / Schranke', 'Beweisidee'],
          rows: [
            ['VERTEX COVER', 'Matching-Heuristik', '**2-Approximation**', 'Gewählte Kanten bilden Matching $M \\implies \\text{OPT} \\ge |M|$ und $|C| = 2|M|$.'],
            ['$\\Delta$-TSP (metrisch)', 'MST-Heuristik / Christofides', '**2-Approx** / **3/2-Approx**', '$c(T) \\le \\text{OPT}$, Verdoppeln ($2 c(T)$), Shortcutting mit Dreiecksungleichung.'],
            ['Allgemeines TSP', 'Unmöglichkeit (falls $P \\neq \\text{NP}$)', '**Keine $\\alpha$-Approx**', 'Reduktion von HC: Kanten Gewicht $1$, Nicht-Kanten Gewicht $\\alpha n + 1$.'],
            ['COLORING', 'Greedy / Min-Grad Greedy', '$\\Delta + 1$ bzw. $\\lfloor \\text{mad} \\rfloor + 1$ Farben', 'Jeder Knoten hat $\\le \\Delta$ Nachbarn $\\implies$ stets eine Farbe aus $\\{1, \\dots, \\Delta+1\\}$ frei.'],
          ],
        },
      },
      {
        heading: 'coNP, PSPACE & der Satz von Savitch',
        body: [
          '- **coNP:** $X \\in \\text{coNP} \\iff \\overline{X} \\in \\text{NP}$ (kurze, polynomiell prüfbare Widerlegungen für NEIN-Instanzen). Klassische coNP-vollständige Probleme: **TAUTOLOGY**, **UNSAT**, **NON-HAM-CYCLE**.',
          '- **PSPACE & Satz von Savitch:** $\\text{PSPACE}$ enthält alle Probleme, die mit polynomiellem Speicherplatz lösbar sind. Der **Satz von Savitch** zeigt $\\text{PSPACE} = \\text{NPSPACE}$ (nur quadratischer Platz-Overhead $\\mathcal{O}(s(n)^2)$ bei Determinisierung!).',
          '- **Satz von Ladner:** Falls $P \\neq \\text{NP}$, gibt es NP-Intermediate-Probleme (Kandidaten: Graphisomorphie GI, Faktorisierung).',
        ],
      },
      {
        heading: 'Spickzettel für Prof. Hoefers Reduktionsketten-Tabellen',
        body: [
          'Diese Tabellen bringen in fast jeder Klausur 10–20 Punkte! Entscheidend ist die genaue Unterscheidung zwischen $\\le_p$ und $\\le_m$:',
        ],
        table: {
          headers: ['Relation', 'Vererbung nach LINKS ($B \\to A$)', 'Vererbung nach RECHTS ($A \\to B$)'],
          rows: [
            ['$A \\le_p B$', 'in P, in NP, in coNP, in PSPACE, entscheidbar, semi-e.', 'NP-schwer, coNP-schwer, (unter $P \\neq \\text{NP}$: $\\notin P$), unentsch., nicht semi-e.'],
            ['$A \\le_m B$', '**NUR** entscheidbar, semi-entscheidbar!', '**NUR** unentscheidbar, nicht semi-entscheidbar!'],
            ['Kombi-Trick!', '$B \\le_m D_{\\text{diag}}$ und $B \\le_m H \\implies B$ und $\\overline{B}$ semi-e.', '$\\implies B$ ist **entscheidbar** (Satz von Post)!'],
          ],
        },
      },
    ],
    examTips: [
      'Merke die Ankerprobleme für Tabellen: **In P:** Graphzusammenhang, Matching, Primzahl. **NPC:** SAT, 3-SAT, Clique, VC, IS, HK, TSP, Coloring, FVS, Dominating Set, Subset-Sum, Partition, Knapsack. **coNPC:** Tautology, Non-HK. **NP (offen):** Graphisomorphie. **r.a. & unentsch.:** $H, H_\\varepsilon, \\text{PCP}, \\overline{D}$. **Nicht r.a.:** $D, \\overline{H}, H_{\\text{tot}}, \\overline{H_{\\text{tot}}}$.',
      'Ein unentscheidbares Problem kann durchaus **NP-schwer** sein (z. B. $\\text{HK} \\le_p E$ mit $E$ unentscheidbar)!',
    ],
    relatedSlugs: ['buk-reduktionen-semi-entscheidbarkeit', 'buk-cook-levin-np-vollstaendigkeit'],
    practiceTasks: [
      { moduleId: 'buk', taskId: 'buk_proof_classification', label: 'Tabellen & Approximation üben' },
      { moduleId: 'buk', taskId: 'buk_knowledge', label: 'Wissensfragen üben' },
    ],
  },
];
