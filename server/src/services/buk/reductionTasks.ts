import { BukProofItem, BukProofCollectionMeta } from './types';

export const REDUCTIONS_META: BukProofCollectionMeta = {
  typeId: 'buk_proof_reductions',
  title: 'Reduktionen (≤ₘ), Unterprogrammtechnik & Semi-Entscheidbarkeit',
  shortTitle: 'Reduktionen & Semi-Entsch.',
  description:
    'Many-One-Reduktionen ($\\le_m$), Unterprogrammtechnik von $D, H, H_\\varepsilon, H_{\\text{tot}}$, rekursive Aufzählbarkeit (Aufzähler) und Abschlusseigenschaften.',
  wikiSlug: 'buk-reduktionen-semi-entscheidbarkeit',
};

export const REDUCTION_TASKS: BukProofItem[] = [
  {
    id: 'red-orig-1',
    title: 'Akzeptanzproblem $L = \\{\\langle M \\rangle w \\mid M \\text{ akzeptiert } w\\}$',
    topic: 'Unterprogrammtechnik von $H$',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle w \\mid M \\text{ akzeptiert } w\\}$$',
    hints: [
      'Der Satz von Rice ist hier nicht direkt anwendbar (Eingabe ist ein Paar $\\langle M \\rangle w$). Nutze die **Unterprogrammtechnik** vom allgemeinen Halteproblem $H$.',
      'Biege in einer konstruierten TM $M\'$ alle Übergänge in den verwerfenden Endzustand auf den akzeptierenden Endzustand um!',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **unentscheidbar**. Wir zeigen dies mit der Unterprogrammtechnik vom allgemeinen Halteproblem $H = \\{\\langle M \\rangle w \\mid M \\text{ hält auf } w\\}$.',
      '**Annahme:** Es existiere eine TM $M_L$, die $L$ entscheidet. Wir konstruieren eine TM $M_H$, die $H$ entscheidet.',
      '**Konstruktion von $M_H$ bei Eingabe $w\'$:**\n1. Beginnt $w\'$ nicht mit einer gültigen Gödelnummer (oder ist nicht von der Form $\\langle M \\rangle w$), verwirft $M_H$.\n2. Andernfalls konstruiert $M_H$ aus $\\langle M \\rangle$ die Gödelnummer einer TM $M\'$, die sich identisch zu $M$ verhält, jedoch alle Übergänge in den verwerfenden Endzustand auf den akzeptierenden Endzustand umbiegt.\n3. Anschließend simuliert $M_H$ das Unterprogramm $M_L$ auf $\\langle M\' \\rangle w$ und übernimmt dessen Ausgabe.\n\n**Berechenbarkeit:** Die Konstruktion von $\\langle M\' \\rangle$ aus $\\langle M \\rangle$ ist berechenbar, da lediglich die Zielzustände endlich vieler Übergänge in der Beschreibung von $M$ ersetzt werden.',
      '**Korrektheit:** Ungültige Eingaben werden korrekt verworfen. Für eine gültige Eingabe $\\langle M \\rangle w$ unterscheiden wir zwei Fälle:\n- $\\langle M \\rangle w \\in H \\implies M$ hält auf $w \\implies M\'$ akzeptiert $w \\implies \\langle M\' \\rangle w \\in L \\implies M_L$ akzeptiert $\\implies M_H$ akzeptiert.\n- $\\langle M \\rangle w \\notin H \\implies M$ hält nicht auf $w \\implies M\'$ akzeptiert $w$ nicht $\\implies \\langle M\' \\rangle w \\notin L \\implies M_L$ verwirft $\\implies M_H$ verwirft.',
      '**Widerspruch:** Damit entscheidet $M_H$ das unentscheidbare Halteproblem $H$. Also ist $L$ unentscheidbar.',
    ],
    commonPitfalls: [
      'Bei Unterprogrammtechnik in Klausuren immer explizit festhalten: (1) Umgang mit ungültigen Eingaben, (2) Berechenbarkeit der Konstruktion von $M\'$, (3) beide Richtungen der Korrektheit!',
    ],
  },
  {
    id: 'red-orig-2a',
    title: 'Transitivität der Many-One-Reduktion ($\\le_m$)',
    topic: 'Eigenschaften von Reduktionen',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass das Reduktionskonzept $\\le_m$ **transitiv** ist, d. h. für beliebige Sprachen $A, B, C \\subseteq \\Sigma^*$ gilt:\n\n$$(A \\le_m B \\;\\land\\; B \\le_m C) \\implies A \\le_m C$$',
    hints: [
      'Wähle die totalen berechenbaren Funktionen $g$ (für $A \\le_m B$) und $f$ (für $B \\le_m C$) und betrachte ihre Verkettung $f \\circ g$.',
    ],
    solutionSteps: [
      'Wegen $A \\le_m B$ gibt es eine totale berechenbare Funktion $g$ mit $x \\in A \\iff g(x) \\in B$. Wegen $B \\le_m C$ gibt es eine totale berechenbare Funktion $f$ mit $y \\in B \\iff f(y) \\in C$.',
      'Für die Verkettung $h := f \\circ g$ gilt für alle $x \\in \\Sigma^*$:\n$$x \\in A \\iff g(x) \\in B \\iff f(g(x)) \\in C.$$',
      'Da die Hintereinanderausführung zweier totaler berechenbarer Funktionen wieder total berechenbar ist, ist $h$ eine gültige Reduktion $A \\le_m C$.',
    ],
  },
  {
    id: 'red-orig-2b',
    title: 'Komplement-Erhaltung von $\\le_m$',
    topic: 'Eigenschaften von Reduktionen',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie für beliebige Sprachen $A, B \\subseteq \\Sigma^*$:\n\n$$A \\le_m B \\implies \\overline{A} \\le_m \\overline{B}$$',
    hints: [
      'Negiere einfach beide Seiten der Äquivalenz $x \\in A \\iff f(x) \\in B$!',
    ],
    solutionSteps: [
      'Wegen $A \\le_m B$ existiert eine totale berechenbare Funktion $f$ mit $x \\in A \\iff f(x) \\in B$ für alle $x \\in \\Sigma^*$.',
      'Durch Negation beider Seiten folgt:\n$$x \\in \\overline{A} \\iff x \\notin A \\iff f(x) \\notin B \\iff f(x) \\in \\overline{B}.$$',
      'Dieselbe totale berechenbare Funktion $f$ ist somit auch eine Reduktion $\\overline{A} \\le_m \\overline{B}$.',
    ],
  },
  {
    id: 'red-orig-3',
    title: 'Kanonischer Aufzähler vs. beliebiger Aufzähler',
    topic: 'Rekursive Aufzählbarkeit',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Ein **kanonischer Aufzähler** ist ein Aufzähler, der die Wörter in kanonischer Reihenfolge (aufsteigend nach Länge, bei gleicher Länge lexikographisch) ausgibt.\n\nZeigen oder widerlegen Sie: *Wenn für eine Sprache $L$ ein Aufzähler existiert, dann existiert für $L$ auch ein kanonischer Aufzähler.*',
    hints: [
      'Wenn eine unendliche Sprache $L$ einen kanonischen Aufzähler $A_k$ besitzt, kannst du für ein gegebenes $w$ abbrechen, sobald $A_k$ ein Wort $w\' > w$ ausgibt — was folgt für die Entscheidbarkeit von $L$?',
    ],
    solutionSteps: [
      '**Behauptung:** Die Aussage ist **falsch** (Widerlegung).',
      '**Gegenbeispiel:** Wähle eine Sprache $L$, die rekursiv aufzählbar, aber **nicht entscheidbar** ist (z. B. das Halteproblem $H$). Insbesondere ist $L$ unendlich.',
      '**Widerspruchsannahme:** Angenommen, für $L$ existiert ein kanonischer Aufzähler $A_k$. Dann entscheiden wir $L$ bei Eingabe $w$ wie folgt:\nSimuliere $A_k$ so lange, bis erstmals ein Wort $w\' \\ge w$ (in kanonischer Ordnung) ausgegeben wird. Da $L$ unendlich ist, existiert stets ein solches $w\' \\in L$, die Simulation terminiert also immer. Gilt $w\' = w$, akzeptiere; gilt $w\' > w$, kann $A_k$ wegen der streng aufsteigenden Reihenfolge $w$ niemals mehr ausgeben — verwirf.',
      '**Widerspruch:** Damit wäre $L$ entscheidbar. Also besitzt nicht jede rekursiv aufzählbare Sprache einen kanonischen Aufzähler.',
    ],
  },
  {
    id: 'red-orig-4',
    title: 'Unterprogrammtechnik: $D$ unentscheidbar $\\implies H$ unentscheidbar',
    topic: 'Unterprogrammtechnik',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mit **Unterprogrammtechnik**: Wenn die Diagonalsprache $D = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert } \\langle M \\rangle \\text{ nicht}\\}$ unentscheidbar ist, dann ist das allgemeine Halteproblem $H = \\{\\langle M \\rangle w \\mid M \\text{ hält auf } w\\}$ unentscheidbar.',
    hints: [
      'Nutze $M_H$ zuerst als „Sicherheitsnetz“: Prüfe mit $M_H(\\langle M \\rangle \\langle M \\rangle)$, ob $M$ überhaupt hält. Nur wenn ja, simuliere $M$ auf $\\langle M \\rangle$ gefahrlos zu Ende!',
    ],
    solutionSteps: [
      '**Annahme:** Es gibt eine TM $M_H$, die $H$ entscheidet. Wir konstruieren eine TM $M_D$, die $D$ entscheidet.',
      '**Konstruktion von $M_D$ bei Eingabe $w$:**\n1. Falls $w$ keine gültige Gödelnummer $\\langle M \\rangle$ ist, verwirf.\n2. Rufe $M_H(\\langle M \\rangle \\langle M \\rangle)$ auf.\n3. Falls $M_H$ **verwirft** ($M$ hält nicht auf $\\langle M \\rangle$): akzeptiere sofort (denn $M$ akzeptiert $\\langle M \\rangle$ nicht).\n4. Falls $M_H$ **akzeptiert** ($M$ hält garantiert auf $\\langle M \\rangle$): simuliere $M$ auf $\\langle M \\rangle$ bis zur Termination. Akzeptiert $M$, verwirf; verwirft $M$, akzeptiere.',
      '**Widerspruch:** $M_D$ terminiert immer und entscheidet $D$. Also ist $H$ unentscheidbar.',
    ],
  },
  {
    id: 'red-orig-5',
    title: 'Rekursive Aufzählbarkeit von $L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert ein Palindrom}\\}$',
    topic: 'Semi-Entscheidbarkeit / Dovetailing',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen oder widerlegen Sie, dass die folgende Sprache **rekursiv aufzählbar** ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert ein Palindrom}\\}$$',
    hints: [
      'Nutze das **Dovetailing-Verfahren**: Im Schritt $k$ simuliere $M$ auf den ersten $k$ Palindromen $p_1, \\dots, p_k$ für jeweils höchstens $k$ Rechenschritte!',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **rekursiv aufzählbar** (äquivalent: semi-entscheidbar).',
      '**Konstruktion eines Semi-Entscheiders $M_{\\text{semi}}$ bei Eingabe $x$:**\n1. Prüfe $x = \\langle M \\rangle \\in G$ (sonst verwerfen).\n2. Sei $p_1, p_2, \\dots$ die berechenbare kanonische Aufzählung aller Palindrome über $\\{0, 1\\}$.\n3. Für $k = 1, 2, 3, \\dots$: Simuliere $M$ auf jedem der Palindrome $p_1, \\dots, p_k$ für jeweils höchstens $k$ Schritte. Akzeptiert $M$ dabei eines davon, halte an und **akzeptiere**.',
      '**Korrektheit:** Akzeptiert $M$ ein Palindrom $p_i$ in $t$ Schritten, akzeptiert $M_{\\text{semi}}$ spätestens in Runde $k = \\max(i, t)$. Akzeptiert $M$ kein Palindrom, akzeptiert $M_{\\text{semi}}$ niemals.',
    ],
  },
  {
    id: 'red-orig-6',
    title: 'Semi-Entscheidbarkeit & Komplement von $\\{\\langle M \\rangle w \\mid M \\text{ akzeptiert } w \\text{ nicht}\\}$',
    topic: 'Semi-Entscheidbarkeit & Satz von Post',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Geben Sie für die folgende Sprache an, ob sie **entscheidbar** ist und ob sie sowie ihr **Komplement** **semi-entscheidbar** sind. Beweisen Sie Ihre Behauptungen:\n\n$$L = \\{\\langle M \\rangle w \\mid M \\text{ akzeptiert } w \\text{ nicht}\\}$$',
    hints: [
      'Betrachte zuerst das Komplement $\\overline{L}$ (achte auf ungültige Eingaben — sie liegen in $\\overline{L}$!) und nutze den Satz von Post.',
    ],
    solutionSteps: [
      '**Ergebnis:** $L$ ist **nicht entscheidbar** und **nicht semi-entscheidbar**; $\\overline{L}$ ist **semi-entscheidbar**.',
      '**1. $\\overline{L}$ ist semi-entscheidbar:** Bei Eingabe $x$: Falls $x$ nicht die Form $\\langle M \\rangle w$ hat, gilt $x \\notin L \\implies x \\in \\overline{L}$, also sofort akzeptieren. Falls $x = \\langle M \\rangle w$, simuliere $M$ auf $w$ mit einer universellen TM und akzeptiere genau dann, wenn $M$ akzeptiert.',
      '**2. $L$ ist nicht entscheidbar:** Sonst wäre auch $\\overline{L}$ und damit $L_{\\text{acc}} = \\{\\langle M \\rangle w \\mid M \\text{ akz. } w\\} = \\overline{L} \\cap (G \\cdot \\Sigma^*)$ entscheidbar — Widerspruch.',
      '**3. $L$ ist nicht semi-entscheidbar:** Wäre $L$ semi-entscheidbar, so wären sowohl $L$ als auch $\\overline{L}$ semi-entscheidbar, womit $L$ nach dem Satz von Post entscheidbar wäre — Widerspruch!',
    ],
  },
  {
    id: 'red-orig-7',
    title: 'Reduktion $L_1 \\le_m L_1 \\cap L_2$ bei zwei semi-entscheidbaren Sprachen',
    topic: 'Reduktionen & Abschlusseigenschaften',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      '$L_1$ und $L_2$ seien zwei **semi-entscheidbare** Sprachen über $\\Sigma = \\{0, 1\\}$ mit $L_1 \\cup L_2 = \\Sigma^*$ und $101 \\in L_1 \\cap L_2$.\n\nBeweisen Sie, dass $L_1 \\le_m L_1 \\cap L_2$ gilt.',
    hints: [
      'Starte die Semi-Entscheider $M_1$ und $M_2$ verzahnt (parallel) auf $x$. Wegen $L_1 \\cup L_2 = \\Sigma^*$ muss mindestens einer in endlicher Zeit akzeptieren!',
    ],
    solutionSteps: [
      '**Konstruktion von $f(x)$:** Simuliere die Semi-Entscheider $M_1(x)$ und $M_2(x)$ abwechselnd schrittweise:\n- Akzeptiert $M_1(x)$ zuerst ($x \\in L_1$), gib $f(x) := 101$ aus.\n- Akzeptiert $M_2(x)$ zuerst ($x \\in L_2$), gib $f(x) := x$ aus.',
      '**Totalität:** Da $L_1 \\cup L_2 = \\Sigma^*$, liegt jedes $x$ in $L_1$ oder $L_2$; mindestens eine Maschine akzeptiert nach endlich vielen Schritten.',
      '**Korrektheit:**\n- Im 1. Fall gilt $x \\in L_1$ und $f(x) = 101 \\in L_1 \\cap L_2$.\n- Im 2. Fall gilt $x \\in L_2$ und $f(x) = x$, also $x \\in L_1 \\iff x \\in L_1 \\cap L_2 \\iff f(x) \\in L_1 \\cap L_2$.',
    ],
  },
  {
    id: 'red-orig-8',
    title: 'Abschlusseigenschaft: $L$ entscheidbar $\\implies L^2$ entscheidbar',
    topic: 'Abschlusseigenschaften',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen oder widerlegen Sie:\n\n*Wenn $L \\subseteq \\Sigma^*$ entscheidbar ist, dann ist auch $L^2 = \\{uv \\mid u, v \\in L\\}$ entscheidbar.*',
    hints: [
      'Ein Wort $w$ der Länge $n$ besitzt genau $n + 1$ mögliche Zerlegungen $w = uv$.',
    ],
    solutionSteps: [
      '**Behauptung:** Die Aussage ist **wahr** ($L^2$ ist entscheidbar).',
      '**Beweis:** Sei $M_L$ ein Entscheider für $L$. Bei Eingabe $w$ der Länge $n$ probiere alle $n + 1$ Zerlegungen $w = u_i v_i$ ($i = 0, \\dots, n$) durch und rufe jeweils $M_L(u_i)$ und $M_L(v_i)$ auf. Akzeptieren beide für mindestens ein $i$, akzeptiere; sonst verwirf. Da es nur endlich viele Zerlegungen gibt und $M_L$ immer hält, entscheidet diese TM die Sprache $L^2$.',
    ],
  },
  {
    id: 'red-orig-9a',
    title: 'TM akzeptiert genau 42 Wörter (Unterprogrammtechnik)',
    topic: 'Unterprogrammtechnik von $H_\\varepsilon$',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe der **Unterprogrammtechnik** (ohne Satz von Rice), dass die folgende Sprache unentscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert genau } 42 \\text{ Wörter}\\}$$',
    hints: [
      'Baue aus $\\langle M \\rangle$ eine TM $M^*$, die $41$ feste Wörter ($1, 1^2, \\dots, 1^{41}$) immer akzeptiert und auf $\\varepsilon$ die Maschine $M(\\varepsilon)$ simuliert und bei Halt akzeptiert.',
    ],
    solutionSteps: [
      '**Annahme:** $M_1$ entscheidet $L$. Wir konstruieren $M_\\varepsilon$ für $H_\\varepsilon$:\n1. Verwirf, falls die Eingabe keine gültige Gödelnummer $\\langle M \\rangle \\in G$ ist.\n2. Konstruiere $\\langle M^* \\rangle$ für eine TM $M^*$, die die $41$ festen Wörter $1, 1^2, \\dots, 1^{41}$ immer akzeptiert, auf $\\varepsilon$ die TM $M$ auf $\\varepsilon$ simuliert (und bei Halt akzeptiert), und alle anderen Eingaben verwirft.\n3. Rufe $M_1(\\langle M^* \\rangle)$ auf und übernimm dessen Ergebnis.\n\n**Berechenbarkeit:** Aus der endlichen Beschreibung $\\langle M \\rangle$ lässt sich $\\langle M^* \\rangle$ algorithmisch konstruieren (Vorschalten der Abfrage für die 41 festen Wörter + Simulation von $M(\\varepsilon)$).',
      '**Korrektheit:**\n- $\\langle M \\rangle \\in H_\\varepsilon \\implies M$ hält auf $\\varepsilon \\implies M^*$ akzeptiert genau $41 + 1 = 42$ Wörter $\\implies \\langle M^* \\rangle \\in L \\implies M_1$ und $M_\\varepsilon$ akzeptieren.\n- $\\langle M \\rangle \\notin H_\\varepsilon \\implies M$ hält nicht auf $\\varepsilon \\implies M^*$ akzeptiert nur $41$ Wörter $\\implies \\langle M^* \\rangle \\notin L \\implies M_1$ und $M_\\varepsilon$ verwerfen.\nWiderspruch zur Unentscheidbarkeit von $H_\\varepsilon$!',
    ],
    commonPitfalls: [
      'Achte darauf, dass $M^*$ auf $\\varepsilon$ wirklich $M(\\varepsilon)$ simuliert und nicht auf $42$ verschiedenen Wörtern — bei 41 festen Wörtern + 1 Testwort ($\\varepsilon$) ist die Fallunterscheidung ($42$ vs. $41$) am saubersten!',
    ],
  },
  {
    id: 'red-orig-9b',
    title: 'TM bewegt den Kopf auf Eingabe $w$ nie nach links',
    topic: 'Entscheidbarer Sonderfall',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle w \\mid M \\text{ bewegt auf Eingabe } w \\text{ den Kopf nie nach links}\\}$$',
    hints: [
      'Achtung Fangfrage! Bewegt $M$ den Kopf nie nach links, kann $M$ Zellen links vom Kopf nie wieder lesen — nach wie vielen Schritten auf einer Zelle bzw. im Blank-Bereich hinter $w$ wiederholt sich garantiert ein Zustand?',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **entscheidbar**!',
      '**Beweis:** Solange $M$ den Kopf nie nach links bewegt, sind Zellen links vom Kopf irrelevant.\n- Auf derselben Bandzelle kann $M$ höchstens $|Q| \\cdot |\\Gamma|$ Schritte verweilen, ohne nach rechts zu gehen — danach wiederholt sich $(q, a)$ an Ort und Stelle (Endlosschleife ohne Linksbewegung).\n- Hinter dem Ende von $w$ (im reinen Blank-Bereich) wiederholt sich nach höchstens $|Q|$ Rechtsbewegungen über $B$ ein Zustand (unendliches Rechtslaufen ohne Linksbewegung).\n- **Entscheider:** Simuliere $M$ auf $w$ für maximal $(|w| + |Q| + 1) \\cdot |Q| \\cdot |\\Gamma|$ Schritte. Bewegt $M$ dabei den Kopf nach links, verwirf; hält $M$ vorher oder überschreitet die Schranke ohne Linksbewegung, akzeptiere.',
    ],
  },
  {
    id: 'red-orig-10a',
    title: 'TM schreibt auf Eingabe $w$ irgendwann das Symbol $\\#$',
    topic: 'Unterprogrammtechnik von $H$',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe der **Unterprogrammtechnik**, dass die folgende Sprache unentscheidbar ist:\n\n$$L_\\# = \\{\\langle M \\rangle w \\mid M \\text{ schreibt auf Eingabe } w \\text{ irgendwann das Symbol } \\#\\}$$',
    hints: [
      'Benenne in $M^*$ jedes Vorkommen von $\\#$ im Bandalphabet von $M$ um und lasse $M^*$ genau dann $\\#$ schreiben, wenn $M$ auf $w$ hält.',
    ],
    solutionSteps: [
      '**Annahme:** $M_\\#$ entscheidet $L_\\#$. Wir bauen $M_H$ für $H$:\n1. Verwirf ungültige Eingaben (nicht von der Form $\\langle M \\rangle w$).\n2. Konstruiere $M^*$, die sich exakt wie $M$ verhält, aber ein evtl. in $\\Gamma_M$ enthaltenes $\\#$ durch ein frisches Symbol $\\#\' \\notin \\Gamma_M$ ersetzt (inkl. aller Übergänge). Sobald $M$ hält, schreibt $M^*$ ein $\\#$ auf das Band und hält.\n3. Rufe $M_\\#(\\langle M^* \\rangle w)$ auf und übernimm dessen Ausgabe.\n\n**Berechenbarkeit:** Aus der endlichen Beschreibung von $M$ lässt sich $\\langle M^* \\rangle$ algorithmisch durch Umbenennen von $\\#$ und Anhängen des Schreibschritts am Haltezustand erzeugen.',
      '**Korrektheit:**\n- $\\langle M \\rangle w \\in H \\implies M$ hält auf $w \\implies M^*$ schreibt auf $w$ ein $\\# \\implies \\langle M^* \\rangle w \\in L_\\# \\implies M_\\#$ und $M_H$ akzeptieren.\n- $\\langle M \\rangle w \\notin H \\implies M$ hält nicht auf $w \\implies M^*$ schreibt auf $w$ nie $\\# \\implies \\langle M^* \\rangle w \\notin L_\\# \\implies M_\\#$ und $M_H$ verwerfen.\nWiderspruch zur Unentscheidbarkeit von $H$!',
    ],
    commonPitfalls: [
      'Nicht vergessen, ein bereits vorhandenes $\\#$ im Bandalphabet von $M$ umzubenennen — sonst könnte $M^*$ schon während der Simulation $\\#$ schreiben, obwohl $M$ gar nicht hält!',
    ],
  },
  {
    id: 'red-orig-10b',
    title: 'TM besucht auf Eingabe $w$ nur endlich viele Bandzellen ($L_{\\text{Platz}}$)',
    topic: 'Unterprogrammtechnik von $H$',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe der **Unterprogrammtechnik**, dass die folgende Sprache unentscheidbar ist:\n\n$$L_{\\text{Platz}} = \\{\\langle M \\rangle w \\mid M \\text{ besucht auf Eingabe } w \\text{ nur endlich viele Bandzellen}\\}$$',
    hints: [
      'Baue $M^*$ so, dass $M^*$ bei **jedem einzelnen** Simulationsschritt von $M$ eine Markierung am rechten Rand um 1 Zelle weiter nach rechts schiebt — dann besucht $M^*$ genau dann endlich viele Zellen, wenn $M$ **hält**!',
    ],
    solutionSteps: [
      '**Annahme:** $M_{\\text{Platz}}$ entscheidet $L_{\\text{Platz}}$. Wir bauen $M_H$ für $H$:\n1. Verwirf ungültige Eingaben.\n2. Konstruiere $M^*$, die $M$ auf $w$ simuliert und nach jedem Simulationsschritt eine Randmarkierung auf einer Zusatzspur um eine Zelle weiter nach rechts verschiebt. Sobald $M$ hält, hält auch $M^*$.\n3. Rufe $M_{\\text{Platz}}(\\langle M^* \\rangle w)$ auf und übernimm die Ausgabe.\n\n**Berechenbarkeit:** $\\langle M^* \\rangle$ entsteht algorithmisch aus $\\langle M \\rangle$ (Spurerweiterung + Markierungs-Routine pro Schritt).',
      '**Korrektheit:**\n- $\\langle M \\rangle w \\in H \\implies M$ hält auf $w$ nach $t$ Schritten $\\implies M^*$ besucht nur endlich viele Bandzellen $\\implies \\langle M^* \\rangle w \\in L_{\\text{Platz}} \\implies M_H$ akzeptiert.\n- $\\langle M \\rangle w \\notin H \\implies M$ hält nicht auf $w \\implies M^*$ schiebt die Markierung unendlich weit nach rechts $\\implies \\langle M^* \\rangle w \\notin L_{\\text{Platz}} \\implies M_H$ verwirft.\nWiderspruch zur Unentscheidbarkeit von $H$!',
    ],
    commonPitfalls: [
      'Achtung: Eine nicht-haltende TM $M$ kann auch auf endlich vielen Zellen in einer Schleife hängen! Deshalb MUSS $M^*$ in jedem Schritt aktiv eine neue Zelle weiter rechts besuchen.',
    ],
  },
  {
    id: 'red-orig-11a',
    title: 'TM erreicht auf Eingabe $w$ irgendwann ein komplett leeres Band',
    topic: 'Unterprogrammtechnik von $H$',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe der **Unterprogrammtechnik**, dass die folgende Sprache unentscheidbar ist (für $w = \\varepsilon$ wird das Band erst nach mindestens einem Schritt betrachtet):\n\n$$L_{\\text{leer}} = \\{\\langle M \\rangle w \\mid M \\text{ erreicht auf Eingabe } w \\text{ irgendwann ein leeres Band}\\}$$',
    hints: [
      'Umrahme $w$ sofort links und rechts mit einem frischen Marker $\\#$ (den $M^*$ bei Bedarf nach außen verschiebt, damit das Band während der Simulation nie leer ist). Erst wenn $M$ hält, löscht $M^*$ alles inkl. beider $\\#$!',
    ],
    solutionSteps: [
      '**Annahme:** $M_{\\text{leer}}$ entscheidet $L_{\\text{leer}}$. Konstruiere $M_H$ für $H$:\n1. Verwirf ungültige Eingaben.\n2. Konstruiere $M^*$ mit frischem Trennsymbol $\\# \\notin \\Gamma_M$: Zu Beginn schreibt $M^*$ links und rechts von $w$ je ein $\\#$. Während $M^*$ die Maschine $M$ auf $w$ simuliert, verschiebt sie die $\\#$-Begrenzer bei Bedarf nach außen (sodass das Band während der Simulation nie leer sein kann). Erst wenn $M$ hält, überschreibt $M^*$ das gesamte Band zwischen und einschließlich beider $\\#$ mit Blanks $B$ und hält.\n3. Rufe $M_{\\text{leer}}(\\langle M^* \\rangle w)$ auf und übernimm das Ergebnis.\n\n**Berechenbarkeit:** $\\langle M^* \\rangle$ lässt sich algorithmisch aus $\\langle M \\rangle$ konstruieren.',
      '**Korrektheit:**\n- $\\langle M \\rangle w \\in H \\implies M$ hält auf $w \\implies M^*$ löscht am Ende alles inkl. beider $\\# \\implies \\langle M^* \\rangle w \\in L_{\\text{leer}} \\implies M_H$ akzeptiert.\n- $\\langle M \\rangle w \\notin H \\implies M$ hält nicht $\\implies$ es stehen dauerhaft zwei $\\#$ auf dem Band $\\implies \\langle M^* \\rangle w \\notin L_{\\text{leer}} \\implies M_H$ verwirft.\nWiderspruch zur Unentscheidbarkeit von $H$!',
    ],
    commonPitfalls: [
      'Ohne die beiden $\\#$-Begrenzer könnte $M$ während der Simulation zufällig selbst das Band leeren, ohne danach zu halten!',
    ],
  },
  {
    id: 'red-orig-11b',
    title: 'TM erreicht auf Eingabe $w$ dieselbe Konfiguration zweimal',
    topic: 'Unterprogrammtechnik von $H$',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe der **Unterprogrammtechnik**, dass die folgende Sprache unentscheidbar ist:\n\n$$L_{\\text{Wdh}} = \\{\\langle M \\rangle w \\mid M \\text{ erreicht auf Eingabe } w \\text{ dieselbe Konfiguration zweimal}\\}$$',
    hints: [
      'Achtung: Eine nicht-haltende TM kann unendlich nach rechts laufen, ohne je eine Konfiguration zu wiederholen!',
      'Führe auf einer zweiten Spur einen monoton wachsenden Schrittzähler mit (dadurch wiederholt sich während der Simulation garantiert keine Konfiguration!), und wechsle nach dem Halt von $M$ in eine 1-Zustands-Selbstschleife!',
    ],
    solutionSteps: [
      '**Annahme:** $M_{\\text{Wdh}}$ entscheidet $L_{\\text{Wdh}}$. Konstruiere $M_H$ für $H$:\n1. Verwirf ungültige Eingaben.\n2. Konstruiere $M^*$ mit zwei Spuren: Auf Spur 1 simuliert $M^*$ die Maschine $M$ auf $w$; auf Spur 2 erhöht $M^*$ in jedem Simulationsschritt einen Schrittzähler um $1$ (so sind alle Konfigurationen während der Simulation paarweise verschieden!). Sobald $M$ hält, wechselt $M^*$ in einen neuen Zustand $q_{\\text{loop}}$ mit $\\delta(q_{\\text{loop}}, a) = (q_{\\text{loop}}, a, N)$ (sofortige Konfigurationswiederholung!).\n3. Rufe $M_{\\text{Wdh}}(\\langle M^* \\rangle w)$ auf und übernimm das Ergebnis.\n\n**Berechenbarkeit:** $\\langle M^* \\rangle$ ist aus $\\langle M \\rangle$ algorithmisch konstruierbar (2-Spur-Erweiterung + Zähler + End-Schleife).',
      '**Korrektheit:**\n- $\\langle M \\rangle w \\in H \\implies M$ hält $\\implies M^*$ erreicht $q_{\\text{loop}}$ und wiederholt dieselbe Konfiguration $\\implies \\langle M^* \\rangle w \\in L_{\\text{Wdh}} \\implies M_H$ akzeptiert.\n- $\\langle M \\rangle w \\notin H \\implies$ der Zähler auf Spur 2 wächst streng monoton $\\implies$ keine Konfiguration tritt zweimal auf $\\implies \\langle M^* \\rangle w \\notin L_{\\text{Wdh}} \\implies M_H$ verwirft.\nWiderspruch!',
    ],
    commonPitfalls: [
      'Häufiger Denkfehler: „$M$ hält nicht $\\iff$ $M$ wiederholt eine Konfiguration“ ist **FALSCH** (eine TM kann unendlich weit nach rechts laufen). Der Zähler auf Spur 2 schaltet unbeabsichtigte Wiederholungen sicher aus!',
    ],
  },
  {
    id: 'red-orig-12a',
    title: 'Abschluss-Fangfragen zu Differenz $X \\setminus Y$ und Schnitt $X \\cap Y$',
    topic: 'Abschlusseigenschaften',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen oder widerlegen Sie für Sprachen $X, Y \\subseteq \\{0, 1\\}^*$:\n\n1. Wenn $X$ endlich und $Y$ semi-entscheidbar ist, dann ist $X \\setminus Y$ semi-entscheidbar.\n2. Wenn $X$ entscheidbar und $Y$ rekursiv aufzählbar ist, dann ist $X \\setminus Y$ rekursiv aufzählbar.\n3. Wenn $X \\cap Y$ entscheidbar ist und $X$ entscheidbar und unendlich ist, dann ist $Y$ entscheidbar.',
    hints: [
      'Zu 1: Jede Teilmenge einer endlichen Menge ist endlich. Zu 2: Wähle $X = \\{0, 1\\}^*$, $Y = H$. Zu 3: Wähle disjunkte Endzeichen (`0` vs. `1`)!',
    ],
    solutionSteps: [
      '**1. WAHR:** Ist $X$ endlich, so ist auch $X \\setminus Y \\subseteq X$ endlich. Jede endliche Sprache ist entscheidbar und damit semi-entscheidbar.',
      '**2. FALSCH:** Wähle $X := \\{0, 1\\}^*$ (entscheidbar) und $Y := H$ (rekursiv aufzählbar). Dann ist $X \\setminus Y = \\overline{H}$ nicht rekursiv aufzählbar.',
      '**3. FALSCH:** Wähle $X := \\{w0 \\mid w \\in \\{0, 1\\}^*\\}$ (entscheidbar und unendlich) und $Y := \\{w1 \\mid w \\in H\\}$ (unentscheidbar). Dann ist $X \\cap Y = \\emptyset$ entscheidbar, aber $Y$ unentscheidbar.',
    ],
  },
  {
    id: 'red-orig-12b',
    title: 'Rekursive Aufzählbarkeit von $L_a = \\{\\langle M_i \\rangle \\mid M_i \\text{ hält auf } w_1, \\dots, w_i\\}$',
    topic: 'Dovetailing & Aufzähler',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, ob die folgende Sprache **rekursiv aufzählbar** ist:\n\n$$L_a = \\{\\langle M_i \\rangle \\mid M_i \\text{ hält auf den Eingaben } w_1, w_2, \\dots, w_i\\}$$',
    hints: [
      'Für ein festes $M_i$ handelt es sich um nur **endlich viele** ($i$) Eingaben $w_1, \\dots, w_i$!',
    ],
    solutionSteps: [
      '**Behauptung:** $L_a$ ist **rekursiv aufzählbar**.',
      '**Aufzähler (Dovetailing):** Für $j = 1, 2, 3, \\dots$: Prüfe für alle $i \\le j$, ob $M_i$ auf jedem der $i$ Wörter $w_1, \\dots, w_i$ innerhalb von jeweils höchstens $j$ Schritten hält. Falls ja, gib $\\langle M_i \\rangle$ aus.',
      '**Korrektheit:** Hält $M_i$ auf $w_1, \\dots, w_i$ in $k_1, \\dots, k_i$ Schritten, wird $\\langle M_i \\rangle$ spätestens in Runde $j = \\max(i, k_1, \\dots, k_i)$ ausgegeben. Umgekehrt wird nur ausgegeben, was auf allen $w_1, \\dots, w_i$ tatsächlich hält.',
    ],
  },
  {
    id: 'red-orig-12c',
    title: 'Höchstens 10 Eingaben ohne Halt: Nicht rekursiv aufzählbar',
    topic: 'Reduktion von $H_{\\text{tot}}$',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, ob die folgende Sprache **rekursiv aufzählbar** ist:\n\n$$L_b = \\{\\langle M \\rangle \\mid \\text{es gibt höchstens } 10 \\text{ Eingaben, auf denen } M \\text{ nicht hält}\\}$$',
    hints: [
      'Zeige $H_{\\text{tot}} \\le_m L_b$: Baue $M\'$, die auf $w_1, \\dots, w_{10}$ nicht hält und auf $w_k$ ($k > 10$) die Maschine $M$ auf $w_{k-10}$ simuliert!',
    ],
    solutionSteps: [
      '**Behauptung:** $L_b$ ist **nicht rekursiv aufzählbar**. Wir zeigen $H_{\\text{tot}} \\le_m L_b$.',
      '**Konstruktion:** Ist $x \\notin G$, gib eine feste NEIN-Instanz von $L_b$ aus (z. B. TM, die nie hält). Ist $x = \\langle M \\rangle$, konstruiere $\\langle M\' \\rangle$, wobei $M\'$ bei Eingabe $w = w_k$:\n- für $k \\le 10$ sofort in eine Endlosschleife geht (10 feste Nicht-Halte-Eingaben),\n- für $k > 10$ die Maschine $M$ auf $w_{k-10}$ simuliert.',
      '**Korrektheit:**\n- $\\langle M \\rangle \\in H_{\\text{tot}} \\implies M\'$ hält auf genau $10 \\le 10$ Eingaben nicht $\\implies \\langle M\' \\rangle \\in L_b$.\n- $\\langle M \\rangle \\notin H_{\\text{tot}} \\implies M$ hält auf mind. einem $w_r$ nicht $\\implies M\'$ hält auf $w_1, \\dots, w_{10}$ und $w_{r+10}$ (also $\\ge 11$ Eingaben) nicht $\\implies \\langle M\' \\rangle \\notin L_b$.\nDa $H_{\\text{tot}}$ nicht r.a. ist, ist auch $L_b$ nicht r.a.',
    ],
  },
  {
    id: 'red-orig-13',
    title: 'Jeder Zustand auf jeder Eingabe erreicht: Weder $L$ noch $\\overline{L}$ r.a.',
    topic: 'Reduktion von $H_{\\text{tot}}$',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie die Sprache\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ erreicht für jede Eingabe } w \\in \\Sigma^* \\text{ jeden ihrer Zustände mindestens einmal}\\}.$$\n\nZeigen Sie, dass **weder $L$ noch sein Komplement $\\overline{L}$** rekursiv aufzählbar ist.',
    hints: [
      'Eine einzige Reduktion $H_{\\text{tot}} \\le_m L$ genügt für beide Richtungen, weil weder $H_{\\text{tot}}$ noch $\\overline{H_{\\text{tot}}}$ rekursiv aufzählbar ist!',
      'Lasse $M^*$ zu Beginn auf einem neuen Marker $\\star$ links der Eingabe alle Nicht-Endzustände einmal durchlaufen, bevor sie $M$ auf $w$ startet — dann fehlt nur noch der Endzustand $\\bar{q}$!',
    ],
    solutionSteps: [
      '**Strategie:** Wir zeigen $H_{\\text{tot}} \\le_m L$. Daraus folgt direkt auch $\\overline{H_{\\text{tot}}} \\le_m \\overline{L}$, sodass weder $L$ noch $\\overline{L}$ rekursiv aufzählbar sein kann.',
      '**Konstruktion:** Für $x \\notin G$ gib $x$ aus. Für $x = \\langle M \\rangle$ erweitere $M$ um einen neuen Startzustand $q_{\\text{init}}$ und ein neues Symbol $\\star \\notin \\Gamma_M$: $M^*$ läuft links neben $w$, schreibt $\\star$, durchläuft bei gelesenem $\\star$ nacheinander alle Nicht-Endzustände $q_1, \\dots, q_m$ von $M$, löscht im letzten Nicht-Endzustand $\\star$ wieder, geht zurück zum Eingabeanfang und simuliert $M$ auf $w$.',
      '**Korrektheit:** Alle Nicht-Endzustände werden auf jeder Eingabe durchlaufen; der Endzustand $\\bar{q}$ wird auf jeder Eingabe genau dann erreicht, wenn $M$ auf jeder Eingabe hält ($\\langle M \\rangle \\in H_{\\text{tot}} \\iff \\langle M^* \\rangle \\in L$).',
    ],
  },
  {
    id: 'red-gen-1',
    title: 'Weder $H_{\\text{tot}}$ noch $\\overline{H_{\\text{tot}}}$ ist semi-entscheidbar',
    topic: 'Reduktionen auf $H_{\\text{tot}}$',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie mittels geeigneter Many-One-Reduktionen von $H_\\varepsilon$ bzw. $\\overline{H_\\varepsilon}$, dass weder das totale Halteproblem $H_{\\text{tot}}$ noch sein Komplement $\\overline{H_{\\text{tot}}}$ semi-entscheidbar ist.',
    hints: [
      'Zeige $H_\\varepsilon \\le_m H_{\\text{tot}}$ (liefert $\\overline{H_\\varepsilon} \\le_m \\overline{H_{\\text{tot}}}$) UND $\\overline{H_\\varepsilon} \\le_m H_{\\text{tot}}$ (über schrittbeschränkte Simulation von $M(\\varepsilon)$ für $|w|$ Schritte)!',
    ],
    solutionSteps: [
      '**1. $H_\\varepsilon \\le_m H_{\\text{tot}}$ (zeigt $\\overline{H_{\\text{tot}}}$ nicht semi-entscheidbar):** Konstruiere aus $\\langle M \\rangle$ eine TM $M_1$, die jede Eingabe $w$ ignoriert und $M$ auf $\\varepsilon$ simuliert. Dann $\\langle M \\rangle \\in H_\\varepsilon \\iff \\langle M_1 \\rangle \\in H_{\\text{tot}}$, also auch $\\overline{H_\\varepsilon} \\le_m \\overline{H_{\\text{tot}}}$. Da $\\overline{H_\\varepsilon}$ nicht semi-entscheidbar ist, ist auch $\\overline{H_{\\text{tot}}}$ nicht semi-entscheidbar.',
      '**2. $\\overline{H_\\varepsilon} \\le_m H_{\\text{tot}}$ (zeigt $H_{\\text{tot}}$ nicht semi-entscheidbar):** Für $x \\notin G$ gib eine feste TM aus $H_{\\text{tot}}$ aus. Für $x = \\langle M \\rangle$ konstruiere $M_2$, die auf Eingabe $w$ die TM $M$ auf $\\varepsilon$ für genau $|w|$ Schritte simuliert und bei Halt in eine Endlosschleife geht, sonst anhält.\n- Hält $M$ nie auf $\\varepsilon$, hält $M_2$ auf jedem $w$ ($\\langle M_2 \\rangle \\in H_{\\text{tot}}$).\n- Hält $M$ nach $t$ Schritten, hält $M_2$ auf $0^t$ nicht ($\\langle M_2 \\rangle \\notin H_{\\text{tot}}$).\nDa $\\overline{H_\\varepsilon}$ nicht semi-entscheidbar ist, ist auch $H_{\\text{tot}}$ nicht semi-entscheidbar.',
    ],
  },
  {
    id: 'red-orig-14a',
    title: 'Beschränktes Halten in höchstens 97 Schritten ($H_{\\le 97}$)',
    topic: 'Schrittschranken & Entscheidbarkeit',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass die folgende Sprache entscheidbar ist:\n\n$$H_{\\le 97} = \\{\\langle M \\rangle w \\mid M \\text{ hält auf } w \\text{ nach höchstens } 97 \\text{ Schritten}\\}$$',
    hints: [
      'Wie lange musst du $M$ auf $w$ höchstens simulieren, um sicher zu wissen, ob $M$ innerhalb von 97 Schritten hält?',
    ],
    solutionSteps: [
      '**Behauptung:** $H_{\\le 97}$ ist **entscheidbar**.',
      '**Beweis:** Ein Entscheider prüft, ob die Eingabe die Form $\\langle M \\rangle w$ hat, und simuliert $M$ auf $w$ für maximal $97$ Schritte. Hält $M$ innerhalb dieser 97 Schritte, akzeptiert er; andernfalls bricht er nach 97 Schritten ab und verwirft. Da die Simulation stets terminiert, entscheidet diese TM die Sprache $H_{\\le 97}$.',
    ],
  },
  {
    id: 'red-orig-14b',
    title: 'Halten nach mehr als 97 Schritten ($H_{> 97}$)',
    topic: 'Unterprogrammtechnik von $H$',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass die folgende Sprache entscheidbar ist:\n\n$$H_{> 97} = \\{\\langle M \\rangle w \\mid M \\text{ hält auf } w \\text{ nach mehr als } 97 \\text{ Schritten}\\}$$',
    hints: [
      'Nutze eine Reduktion bzw. die Unterprogrammtechnik von $H$: Stelle $M$ einfach 98 neutrale Dummy-Schritte voran!',
    ],
    solutionSteps: [
      '**Behauptung:** $H_{> 97}$ ist **unentscheidbar** (Reduktion $H \\le_m H_{> 97}$ bzw. Unterprogrammtechnik).',
      '**Konstruktion:** Angenommen, $M_{>97}$ entscheidet $H_{>97}$. Wir bauen einen Entscheider $M_H$ für das allgemeine Halteproblem $H$: Bei gültiger Eingabe $\\langle M \\rangle w$ konstruiere $\\langle M\' \\rangle$, wobei $M\'$ zunächst 98 neutrale Dummy-Schritte ausführt (z. B. den Kopf 49-mal rechts und 49-mal links bewegt, ohne das Band zu verändern) und anschließend $M$ auf $w$ simuliert. Rufe $M_{>97}(\\langle M\' \\rangle w)$ auf und übernimm das Ergebnis.',
      '**Korrektheit:** $M$ hält auf $w \\iff M\'$ hält auf $w$ nach $> 97$ Schritten $\\iff \\langle M\' \\rangle w \\in H_{>97}$. Widerspruch zur Unentscheidbarkeit von $H$.',
    ],
  },
  {
    id: 'red-gen-2',
    title: 'Semi-Entscheidbarkeit & Komplement von $L_{\\ge 3} = \\{\\langle M \\rangle \\mid |L(M)| \\ge 3\\}$',
    topic: 'Dovetailing & Satz von Post',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Betrachten Sie die Sprache $L_{\\ge 3} = \\{\\langle M \\rangle \\mid |L(M)| \\ge 3\\}$. Zeigen Sie:\n\n1. $L_{\\ge 3}$ ist **semi-entscheidbar**.\n2. $L_{\\ge 3}$ ist **nicht entscheidbar**.\n3. $\\overline{L_{\\ge 3}}$ ist **nicht semi-entscheidbar**.',
    hints: [
      '1. Dovetailing (akzeptiere nach 3 verschiedenen Treffern), 2. Satz von Rice, 3. Satz von Post!',
    ],
    solutionSteps: [
      '**1. Semi-entscheidbar:** Prüfe $x = \\langle M \\rangle \\in G$ und simuliere in Runde $k = 1, 2, \\dots$ die TM $M$ auf $w_1, \\dots, w_k$ für je $k$ Schritte. Sobald $M$ mindestens 3 verschiedene Wörter akzeptiert hat, akzeptiere.',
      '**2. Nicht entscheidbar (Satz von Rice):** Mit $S := \\{f \\in \\mathcal{R} \\mid |\\{w \\mid f(w) = 1\\}| \\ge 3\\}$ gilt $L(S) = L_{\\ge 3}$, $S \\neq \\emptyset$ ($L(M) = \\Sigma^*$) und $S \\neq \\mathcal{R}$ ($L(M) = \\emptyset$).',
      '**3. $\\overline{L_{\\ge 3}}$ nicht semi-entscheidbar:** Wäre $\\overline{L_{\\ge 3}}$ semi-entscheidbar, wären $L_{\\ge 3}$ und $\\overline{L_{\\ge 3}}$ beide semi-entscheidbar $\\implies L_{\\ge 3}$ entscheidbar (Widerspruch zu 2).',
    ],
  },
  {
    id: 'red-gen-3',
    title: 'Äquivalenzproblem $L_{\\text{EQ}} = \\{\\langle M_1 \\rangle \\langle M_2 \\rangle \\mid L(M_1) = L(M_2)\\}$',
    topic: 'Many-One-Reduktion ($L_{\\emptyset} \\le_m L_{\\text{EQ}}$)',
    difficulty: 'Knifflig',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Betrachten Sie die Äquivalenzsprache\n\n$$L_{\\text{EQ}} = \\{\\langle M_1 \\rangle \\langle M_2 \\rangle \\mid L(M_1) = L(M_2)\\}.$$\n\n1. Warum lässt sich der **Satz von Rice** nicht direkt auf $L_{\\text{EQ}}$ anwenden?\n2. Zeigen Sie dennoch mittels Reduktion von $L_{\\emptyset} = \\{\\langle M \\rangle \\mid L(M) = \\emptyset\\}$, dass $L_{\\text{EQ}}$ unentscheidbar ist.',
    hints: [
      'Wörter in $L_{\\text{EQ}}$ bestehen aus *Paaren* von Gödelnummern, nicht aus einzelnen $\\langle M \\rangle$.',
      'Fixiere eine TM $M_{\\emptyset}$ mit $L(M_{\\emptyset}) = \\emptyset$ und definiere $g(\\langle M \\rangle) := \\langle M \\rangle \\langle M_{\\emptyset} \\rangle$.',
    ],
    solutionSteps: [
      '**Teil 1:** Der Satz von Rice gilt nur für Sprachen einzelner Gödelnummern der Form $L(S) = \\{\\langle M \\rangle \\mid f_M \\in S\\}$, nicht für Paare $\\langle M_1 \\rangle \\langle M_2 \\rangle$.',
      '**Teil 2 (Reduktion $L_{\\emptyset} \\le_m L_{\\text{EQ}}$):** Sei $M_{\\emptyset}$ eine feste TM, die jede Eingabe verwirft ($L(M_{\\emptyset}) = \\emptyset$). Definiere die berechenbare Funktion:\n$$g(w) := \\begin{cases} \\langle M \\rangle \\langle M_{\\emptyset} \\rangle, & \\text{falls } w = \\langle M \\rangle \\in G \\\\ w_{\\text{no}}, & \\text{sonst (feste Nein-Instanz } w_{\\text{no}} \\notin L_{\\text{EQ}}\\text{)} \\end{cases}$$',
      '**Korrektheit:** Für $w = \\langle M \\rangle \\in G$ gilt $\\langle M \\rangle \\in L_{\\emptyset} \\iff L(M) = \\emptyset = L(M_{\\emptyset}) \\iff \\langle M \\rangle \\langle M_{\\emptyset} \\rangle \\in L_{\\text{EQ}}$. Da $L_{\\emptyset}$ unentscheidbar ist, ist auch $L_{\\text{EQ}}$ unentscheidbar.',
    ],
  },
  {
    id: 'red-orig-15',
    title: 'Lineare Zeitschranke $L_{42} = \\{\\langle M \\rangle \\mid M \\text{ hält nach } \\le 42|w|+42 \\text{ Schritten}\\}$',
    topic: 'Unterprogrammtechnik, Aufzähler & Grenzen von Rice',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie die Sprache\n\n$$L_{42} = \\{\\langle M \\rangle \\mid M \\text{ hält auf jeder Eingabe } w \\text{ nach maximal } 42 \\cdot |w| + 42 \\text{ Schritten}\\}.$$\n\n1. Zeigen Sie mithilfe der **Unterprogrammtechnik** (von $H_\\varepsilon$), dass $L_{42}$ unentscheidbar ist.\n2. Zeigen Sie durch Angabe eines **Aufzählers**, dass $\\overline{L_{42}}$ rekursiv aufzählbar ist.\n3. Folgern Sie, dass $L_{42}$ **nicht** rekursiv aufzählbar ist.\n4. Begründen Sie, warum der **Satz von Rice** auf $L_{42}$ **nicht anwendbar** ist.',
    hints: [
      'Zu 1: $M\'$ benutzt die Eingabelänge $|w|$ als Schrittzähler und simuliert $M$ auf $\\varepsilon$ für $42|w|+42$ Schritte. Terminiert $M$, geht $M\'$ in eine Endlosschleife; sonst hält $M\'$ rechtzeitig!',
      'Zu 2: Zähle ungültige Wörter und alle $\\langle M_k \\rangle$ auf, die auf mindestens einem $w_j$ nach $42|w_j|+42$ Schritten noch nicht gehalten haben (Dovetailing).',
      'Zu 4: Füge einer TM aus $L_{42}$ vorab $42|w|+43$ sinnlose Schritte hinzu — gleiche Funktion, aber nicht in $L_{42}$!',
    ],
    solutionSteps: [
      '**1. Unentscheidbarkeit ($M_{42}$ als Unterprogramm für $H_\\varepsilon$):**\nAngenommen, $M_{42}$ entscheidet $L_{42}$. Zu einer gültigen Gödelnummer $\\langle M \\rangle$ (ungültige Eingaben verwirft $M_\\varepsilon$) konstruiert $M_\\varepsilon$ eine 2-Band-TM $M\'$:\n- Auf Band 1 läuft $M\'$ mit Hilfe von Hilfszuständen $42$-mal über $w$ (ergibt genau $42(|w|+1) = 42|w|+42$ Schritte; bei $w = \\varepsilon$: $42$ Zählerzustände).\n- Parallel simuliert $M\'$ auf Band 2 die TM $M$ auf $\\varepsilon$ für genau diese $42|w|+42$ Schritte.\n- Terminiert $M$ innerhalb dieser Schritte, geht $M\'$ in eine Endlosschleife; sonst hält $M\'$ sofort.\n$M_\\varepsilon$ ruft $M_{42}(\\langle M\' \\rangle)$ auf und **invertiert** das Ergebnis.\n\n**Berechenbarkeit & Korrektheit:** $\\langle M\' \\rangle$ ist algorithmisch aus $\\langle M \\rangle$ konstruierbar.\n- $\\langle M \\rangle \\in H_\\varepsilon \\implies \\exists w : M(\\varepsilon)$ hält in $\\le 42|w|+42$ Schritten $\\implies M\'$ geht auf $w$ in Endlosschleife $\\implies \\langle M\' \\rangle \\notin L_{42} \\implies M_{42}$ verwirft $\\implies M_\\varepsilon$ akzeptiert.\n- $\\langle M \\rangle \\notin H_\\varepsilon \\implies M(\\varepsilon)$ hält nie $\\implies M\'$ hält auf jedem $w$ nach $\\le 42|w|+42$ Schritten $\\implies \\langle M\' \\rangle \\in L_{42} \\implies M_{42}$ akzeptiert $\\implies M_\\varepsilon$ verwirft.\nWiderspruch zur Unentscheidbarkeit von $H_\\varepsilon$.',
      '**2. Aufzähler für $\\overline{L_{42}}$:**\nFür $i = 1, 2, 3, \\dots$ wiederhole:\n- Falls $w_i \\notin G$ (keine gültige Gödelnummer): gib $w_i$ aus.\n- Simuliere für alle $k, j \\in \\{1, \\dots, i\\}$ die TM $M_k$ auf $w_j$ für exakt $42 \\cdot |w_j| + 42$ Schritte. Hat $M_k$ danach noch nicht gehalten, gib $\\langle M_k \\rangle$ aus.\n\n**Korrektheit:** Ungültige Wörter werden in Runde $i$ ausgegeben. Liegt $\\langle M_k \\rangle \\in \\overline{L_{42}} \\cap G$, existiert ein $w_j$, auf dem $M_k$ nach $42|w_j|+42$ Schritten noch nicht hält $\\implies$ Ausgabe spätestens in Runde $\\max(k, j)$. Liegt $\\langle M_k \\rangle \\in L_{42}$, wird es nie ausgegeben.',
      '**3. $L_{42}$ nicht r.a.:** Wäre $L_{42}$ rekursiv aufzählbar, so wären nach (2) sowohl $L_{42}$ als auch $\\overline{L_{42}}$ rekursiv aufzählbar. Nach dem Satz von Post wäre $L_{42}$ dann entscheidbar — Widerspruch zu (1).',
      '**4. Satz von Rice nicht anwendbar:** Die Zugehörigkeit zu $L_{42}$ hängt von der **Laufzeit** (nicht nur von der berechneten Funktion $f_M$) ab. Zu einer TM $M \\in L_{42}$ (z. B. sofort haltend) lässt sich eine TM $M\'$ konstruieren, die zunächst $42|w|+43$ sinnlose Kopfbewegungen ausführt und erst danach $M$ simuliert: Es gilt $f_M = f_{M\'}$, aber $\\langle M \\rangle \\in L_{42}$ und $\\langle M\' \\rangle \\notin L_{42}$.',
    ],
    commonPitfalls: [
      'Achtung in Teil 1: $M_\\varepsilon$ muss die Antwort von $M_{42}$ **invertieren**! Daher lässt sich diese Konstruktion direkt als $\\overline{H_\\varepsilon} \\le_m L_{42}$ (aber nicht als $H_\\varepsilon \\le_m L_{42}$, vgl. Teil 3!) umformulieren.',
      'In Teil 2 nicht vergessen, auch alle **ungültigen Gödelnummern** $w_i \\notin G$ aufzuzählen — sie gehören alle zu $\\overline{L_{42}}$!',
    ],
  },
  {
    id: 'red-orig-16',
    title: 'Standardbeweis: $H$ unentscheidbar $\\implies H_\\varepsilon$ unentscheidbar',
    topic: 'Unterprogrammtechnik (Standardbeweis)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe der **Unterprogrammtechnik** (Skript Satz 2.14): Wenn das allgemeine Halteproblem $H = \\{\\langle M \\rangle w \\mid M \\text{ hält auf } w\\}$ unentscheidbar ist, dann ist auch das **spezielle Halteproblem** $H_\\varepsilon = \\{\\langle M \\rangle \\mid M \\text{ hält auf } \\varepsilon\\}$ unentscheidbar.',
    hints: [
      'Hardcodiere das Wort $w$ in eine neue TM $M_w^*$: Sie schreibt zuerst $w$ auf das leere Band und simuliert dann $M$ auf $w$.',
    ],
    solutionSteps: [
      '**Annahme:** Es gibt eine TM $M_\\varepsilon$, die $H_\\varepsilon$ entscheidet. Wir konstruieren einen Entscheider $M_H$ für $H$.',
      '**Konstruktion von $M_H$ bei Eingabe $x$:**\n1. Falls $x$ nicht die Form $\\langle M \\rangle w$ mit $\\langle M \\rangle \\in G$ hat, verwirf.\n2. Konstruiere aus $\\langle M \\rangle$ und $w$ die Gödelnummer $\\langle M_w^* \\rangle$ einer TM $M_w^*$, die bei Eingabe $\\varepsilon$ zunächst $w$ Zeichen für Zeichen auf das Band schreibt, den Kopf auf das erste Zeichen von $w$ zurückfährt und anschließend $M$ startet.\n3. Rufe $M_\\varepsilon(\\langle M_w^* \\rangle)$ auf und übernimm dessen Ausgabe.\n\n**Berechenbarkeit:** Da $w$ endlich ist, erfordert das Schreiben von $w$ nur $|w| + 1$ zusätzliche Zustände; $\\langle M_w^* \\rangle$ ist also aus $\\langle M \\rangle w$ berechenbar.',
      '**Korrektheit:**\n- $\\langle M \\rangle w \\in H \\implies M$ hält auf $w \\implies M_w^*$ hält auf $\\varepsilon \\implies \\langle M_w^* \\rangle \\in H_\\varepsilon \\implies M_\\varepsilon$ und $M_H$ akzeptieren.\n- $\\langle M \\rangle w \\notin H \\implies M$ hält nicht auf $w \\implies M_w^*$ hält nicht auf $\\varepsilon \\implies \\langle M_w^* \\rangle \\notin H_\\varepsilon \\implies M_\\varepsilon$ und $M_H$ verwerfen.\nWiderspruch zur Unentscheidbarkeit von $H$.',
    ],
    commonPitfalls: [
      'Nicht vergessen, dass $M_w^*$ nach dem Schreiben von $w$ den Kopf wieder an den **Anfang** von $w$ fahren muss, bevor $M$ startet!',
    ],
  },
  {
    id: 'red-orig-17',
    title: 'Standardbeweis: Rekursiv aufzählbar $\\iff$ semi-entscheidbar (Satz 2.31)',
    topic: 'Aufzähler & Dovetailing (Standardbeweis)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie **Satz 2.31**: Eine Sprache $L \\subseteq \\Sigma^*$ ist genau dann **rekursiv aufzählbar** (besitzt einen Aufzähler), wenn sie **semi-entscheidbar** ist (von einer TM erkannt wird).',
    hints: [
      'Hinrichtung: Simuliere den Aufzähler $A$ und vergleiche jedes gedruckte Wort mit $w$.',
      'Rückrichtung: Nutze **Dovetailing** — in Runde $i$ simuliere $M$ auf $w_1, \\dots, w_i$ für jeweils höchstens $i$ Schritte!',
    ],
    solutionSteps: [
      '**($\\Rightarrow$) Rekursiv aufzählbar $\\implies$ semi-entscheidbar:**\nSei $A$ ein Aufzähler für $L$. Wir konstruieren einen Semi-Entscheider $M$ für $L$ bei Eingabe $w$:\n- Simuliere $A$ schrittweise. Immer wenn $A$ ein neues Wort $w\'$ auf sein Ausgabeband schreibt, vergleiche $w\'$ mit $w$. Gilt $w\' = w$, brich ab und **akzeptiere**.\n\n**Korrektheit:**\n- $w \\in L \\implies A$ gibt $w$ nach endlich vielen Schritten aus $\\implies M$ erkennt $w\' = w$ und akzeptiert.\n- $w \\notin L \\implies A$ gibt $w$ niemals aus $\\implies M$ akzeptiert $w$ niemals.',
      '**($\\Leftarrow$) Semi-entscheidbar $\\implies$ rekursiv aufzählbar (Dovetailing):**\nSei $M$ ein Semi-Entscheider für $L$, und sei $w_1, w_2, w_3, \\dots$ die berechenbare kanonische Aufzählung von $\\Sigma^*$. Wir konstruieren einen Aufzähler $A$ für $L$:\n- Für $i = 1, 2, 3, \\dots$: Simuliere nacheinander $M$ auf jedem der Wörter $w_1, w_2, \\dots, w_i$ für jeweils maximal $i$ Schritte. Akzeptiert $M$ das Wort $w_j$ innerhalb dieser $i$ Schritte, drucke $w_j$ aus.\n\n**Korrektheit:**\n- $w_j \\in L \\implies M$ akzeptiert $w_j$ nach einer endlichen Schrittzahl $t \\implies w_j$ wird spätestens in Runde $i = \\max(j, t)$ gedruckt.\n- $w_j \\notin L \\implies M$ akzeptiert $w_j$ nie $\\implies w_j$ wird niemals gedruckt.',
    ],
    commonPitfalls: [
      'In der Rückrichtung niemals $M(w_1)$ erst bis zum Ende simulieren — falls $w_1 \\notin L$ und $M(w_1)$ nicht terminiert, würde kein einziges Wort $w_2, w_3, \\dots$ je erreicht!',
    ],
  },
];
