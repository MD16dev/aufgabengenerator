import { BukProofItem, BukProofCollectionMeta } from './types';

export const RICE_META: BukProofCollectionMeta = {
  typeId: 'buk_proof_rice',
  title: 'Satz von Rice & Entscheidbarkeit',
  shortTitle: 'Satz von Rice',
  description:
    'Einzelne Unentscheidbarkeitsbeweise mit dem 4-Schritte-Schema sowie das Erkennen entscheidbarer Sonderfälle ($L = \\emptyset$, $L = G$, syntaktische Eigenschaften).',
  wikiSlug: 'buk-satz-von-rice',
};

export const RICE_TASKS: BukProofItem[] = [
  {
    id: 'rice-orig-1',
    title: 'Parametrisierte Sprache $L_X = \\{\\langle M \\rangle \\mid X \\subseteq L(M)\\}$',
    topic: 'Satz von Rice & Sonderfall $G$',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie die Sprachen $L_X := \\{\\langle M \\rangle \\mid X \\subseteq L(M)\\}$, wobei $X$ eine Menge von Wörtern über dem Alphabet $\\Sigma = \\{0, 1\\}$ ist.\n\n1. Geben Sie ein $X_1$ an, sodass $L_{X_1}$ **entscheidbar** ist.\n2. Geben Sie ein $X_2$ an, sodass $L_{X_2}$ **unentscheidbar** ist.\n\nZeigen Sie Ihre Behauptungen. Nutzen Sie den **Satz von Rice**, um Unentscheidbarkeit zu zeigen.',
    hints: [
      'Für Teil 1: Für welche Menge $X_1$ gilt $X_1 \\subseteq L(M)$ für *jede* Turingmaschine $M$?',
      'Für Teil 2: Wähle z. B. $X_2 := \\Sigma^*$ (oder ein beliebiges nichtleeres $X_2$) und definiere $S = \\{f \\in \\mathcal{R} \\mid \\forall w \\in X_2 : f(w) = 1\\}$.',
    ],
    solutionSteps: [
      '**Teil 1 (Entscheidbarkeit):** Wir setzen $X_1 := \\emptyset$. Da für jede Turingmaschine $M$ gilt, dass $\\emptyset \\subseteq L(M)$, erhalten wir $L_{X_1} = G$ (die Menge aller gültigen Gödelnummern). Die Sprache $G$ ist laut Vorlesung entscheidbar.',
      '**Teil 2 (Unentscheidbarkeit mit dem Satz von Rice):** Wir wählen $X_2 := \\Sigma^*$ (alternativ funktioniert jedes $X_2 \\neq \\emptyset$). Eine TM $M$ liegt genau dann in $L_{X_2}$, wenn $L(M) = \\Sigma^*$, also $M$ jede Eingabe akzeptiert.',
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\forall w \\in \\Sigma^* : f(w) = 1\\}$.',
      '**Schritt 2 ($L(S) = L_{X_2}$):**\n$$\\begin{aligned} L(S) &= \\{\\langle M \\rangle \\mid M \\text{ berechnet ein } f \\in S\\} \\\\ &= \\{\\langle M \\rangle \\mid \\forall w \\in \\Sigma^* : M \\text{ akzeptiert } w\\} \\\\ &= \\{\\langle M \\rangle \\mid \\Sigma^* \\subseteq L(M)\\} = L_{X_2}. \\end{aligned}$$',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die Funktion der TM, welche jede Eingabe akzeptiert, liegt in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die Funktion der TM, welche jede Eingabe verwirft, liegt nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L_{X_2} = L(S)$ unentscheidbar.',
    ],
    commonPitfalls: [
      'Für jedes $X \\subseteq \\Sigma^*$ enthält $L_X$ mindestens die TM mit $L(M) = \\Sigma^*$, also ist $L_X$ nie leer. Der einzige entscheidbare Fall ist $X_1 = \\emptyset$ mit $L_{X_1} = G$.',
    ],
  },
  {
    id: 'rice-orig-2a',
    title: 'TM entscheidet das Postsche Korrespondenzproblem',
    topic: 'Entscheidbarer Sonderfall ($L = \\emptyset$)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass die folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ entscheidet das Postsche Korrespondenzproblem}\\}$$',
    hints: [
      'Prüfe zuerst: Gibt es überhaupt eine Turingmaschine, die das PCP entscheidet?',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **entscheidbar**.',
      '**Beweis:** Da das Postsche Korrespondenzproblem (PCP) laut Vorlesung unentscheidbar ist, existiert keine Turingmaschine $M$, die PCP entscheidet. Daher gilt $L = \\emptyset$.',
      'Jede endliche Sprache — insbesondere die leere Sprache $\\emptyset$ — ist entscheidbar (durch die TM, die jede Eingabe sofort verwirft).',
    ],
    commonPitfalls: [
      'Nicht blind den Satz von Rice anwenden: Hier wäre $S = \\emptyset$, womit die Voraussetzung $S \\neq \\emptyset$ verletzt ist!',
    ],
  },
  {
    id: 'rice-orig-2b',
    title: 'TM akzeptiert nur Wörter mit $|w| \\le 42$',
    topic: 'Satz von Rice',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass die folgende Sprache entscheidbar ist (nutzen Sie ggf. den Satz von Rice):\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert nur Wörter } w \\text{ mit } |w| \\le 42\\}$$',
    hints: [
      'Achte genau auf das Wort „nur“: $M$ muss Wörter mit $|w| \\le 42$ *nicht* zwingend akzeptieren — verboten ist lediglich, Wörter mit $|w| > 42$ zu akzeptieren ($f(w) \\neq 1$).',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **unentscheidbar** (Satz von Rice).',
      '**Schritt 1:** Definiere $S := \\{f \\in \\mathcal{R} \\mid \\forall w \\in \\Sigma^* : |w| > 42 \\implies f(w) \\neq 1\\}$. (Beachte: $f(w) \\neq 1$ schließt sowohl Verwerfen $f(w) = 0$ als auch Nicht-Terminieren $f(w) = \\bot$ ein.)',
      '**Schritt 2 ($L(S) = L$):**\n$$\\begin{aligned} L(S) &= \\{\\langle M \\rangle \\mid M \\text{ berechnet ein } f \\in S\\} \\\\ &= \\{\\langle M \\rangle \\mid M \\text{ akzeptiert nie ein } w \\text{ mit } |w| > 42\\} \\\\ &= \\{\\langle M \\rangle \\mid M \\text{ akzeptiert nur Wörter } w \\text{ mit } |w| \\le 42\\} = L. \\end{aligned}$$',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die Funktion der TM, welche jede Eingabe verwirft ($f(w) = 0$), liegt in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die Funktion der TM, welche jede Eingabe akzeptiert ($f(w) = 1$), liegt nicht in $S$ (da sie z. B. $1^{43}$ akzeptiert).',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
    commonPitfalls: [
      '$S = \\{f \\in \\mathcal{R} \\mid f(w) = 1 \\text{ wenn } |w| \\le 42\\}$ ist **falsch**, da auch eine TM mit $L(M) = \\emptyset$ in $L$ liegt!',
    ],
  },
  {
    id: 'rice-orig-3',
    title: 'Existenz einer TM $M\'$ mit Akzeptanz nach genau 42 Schritten',
    topic: 'Entscheidbarer Sonderfall ($L = G$)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass die folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid \\text{Es existiert eine TM } M\'\\text{, die } \\langle M \\rangle \\text{ nach genau } 42 \\text{ Schritten akzeptiert}\\}$$',
    hints: [
      'Lies den Existenzquantor genau: Hängt $M\'$ überhaupt von $M$ ab, oder gibt es eine feste TM $M_{42}$, die *jede* Eingabe nach genau 42 Schritten akzeptiert?',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **entscheidbar**.',
      '**Beweis:** Betrachte die feste Turingmaschine $M_{42}$, welche unabhängig von der Eingabe 42 triviale Übergänge ausführt ($q_0 \\to q_1 \\to \\dots \\to q_{42} = q_{\\text{acc}}$) und anschließend akzeptiert.',
      'Für jede gültige Gödelnummer $\\langle M \\rangle \\in G$ erfüllt $M\' := M_{42}$ die Bedingung. Folglich gilt $L = G$. Da $G$ entscheidbar ist, ist auch $L$ entscheidbar.',
    ],
    commonPitfalls: [
      'Erst prüfen, ob die Bedingung trivialerweise immer ($L = G$) oder nie ($L = \\emptyset$) erfüllt ist!',
    ],
  },
  {
    id: 'rice-orig-4',
    title: 'Akzeptierte Sprache hat ungerade (und endliche) Kardinalität',
    topic: 'Satz von Rice',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass folgende Sprache nicht entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid |L(M)| \\text{ ist ungerade (und endlich)}\\}$$\n\nGeben Sie eine Menge $S$ von partiellen Funktionen an und zeigen Sie, dass $L(S) = L$ gilt.',
    hints: [
      'Übersetze $|L(M)|$ mithilfe von $\\{w \\in \\Sigma^* \\mid f(w) = 1\\}$.',
      'Gegenbeispiele: TM mit genau $1$ akzeptiertem Wort ($\\in S$) vs. TM mit $0$ akzeptierten Wörtern ($\\notin S$).',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid |\\{w \\in \\Sigma^* \\mid f(w) = 1\\}| \\text{ ist endlich und ungerade}\\}$.',
      '**Schritt 2 ($L(S) = L$):**\n$$\\begin{aligned} L(S) &= \\{\\langle M \\rangle \\mid f_M \\in S\\} \\\\ &= \\{\\langle M \\rangle \\mid |\\{w \\in \\Sigma^* \\mid M \\text{ akzeptiert } w\\}| \\text{ ist endlich und ungerade}\\} \\\\ &= \\{\\langle M \\rangle \\mid |L(M)| \\text{ ist ungerade (und endlich)}\\} = L. \\end{aligned}$$',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die genau das leere Wort $\\varepsilon$ akzeptiert und sonst verwirft, hat $|L(M)| = 1$ (endlich und ungerade) $\\implies f_M \\in S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die jede Eingabe verwirft, hat $|L(M)| = 0$ (gerade) $\\implies f_M \\notin S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L = L(S)$ unentscheidbar.',
    ],
    commonPitfalls: [
      'Die TM, die alle Eingaben akzeptiert, taugt hier NICHT als Zeuge für $S \\neq \\emptyset$, weil $|\\Sigma^*| = \\infty$ nicht endlich/ungerade ist — besser eine konkrete TM mit $|L(M)| = 1$ (z. B. genau $\\varepsilon$ akzeptieren) angeben!',
    ],
  },
  {
    id: 'rice-orig-5',
    title: 'TM hält auf genau 2337 Eingaben nicht',
    topic: 'Satz von Rice (Halteverhalten)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass die folgende Sprache nicht entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ hält auf genau } 2337 \\text{ Eingaben nicht}\\}$$\n\nGeben Sie dazu eine Menge $S$ von partiellen Funktionen an und zeigen Sie, dass $L(S) = L$ gilt.',
    hints: [
      'Nicht-Halten auf Eingabe $w$ entspricht $f(w) = \\bot$.',
      'Für $S \\neq \\emptyset$: Betrachte eine TM, die auf den 2337 Wörtern $0^1, 0^2, \\dots, 0^{2337}$ in eine Endlosschleife geht und auf allen anderen Eingaben sofort hält.',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid |\\{w \\in \\Sigma^* \\mid f(w) = \\bot\\}| = 2337\\}$.',
      '**Schritt 2 ($L(S) = L$):**\n$$\\begin{aligned} L(S) &= \\{\\langle M \\rangle \\mid f_M \\in S\\} \\\\ &= \\{\\langle M \\rangle \\mid |\\{w \\in \\Sigma^* \\mid M \\text{ hält auf } w \\text{ nicht}\\}| = 2337\\} = L. \\end{aligned}$$',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die auf $w \\in \\{0^1, 0^2, \\dots, 0^{2337}\\}$ in eine Endlosschleife geht und sonst hält, berechnet eine Funktion in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die auf jeder Eingabe sofort hält, hat $0 \\neq 2337$ Nicht-Halte-Eingaben, liegt also nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
    commonPitfalls: [
      'Nicht-Halten entspricht in Hoefers Funktionsnotation $f(w) = \\bot$ (nicht $f(w) = 0$!).',
    ],
  },
  {
    id: 'rice-orig-6a',
    title: 'TM akzeptiert alle Eingaben ($L(M) = \\Sigma^*$)',
    topic: 'Satz von Rice',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass die folgende Sprache unentscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert alle Eingaben}\\}$$',
    hints: [
      'Definiere $S := \\{f \\in \\mathcal{R} \\mid \\forall w \\in \\Sigma^* : f(w) = 1\\}$.',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\forall w \\in \\Sigma^* : f(w) = 1\\}$.',
      '**Schritt 2:** $L(S) = \\{\\langle M \\rangle \\mid \\forall w \\in \\Sigma^* : M \\text{ akzeptiert } w\\} = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die jede Eingabe sofort akzeptiert, berechnet eine Funktion in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die jede Eingabe sofort verwirft, berechnet eine Funktion außerhalb von $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-orig-6b',
    title: 'TM hält auf keiner Eingabe',
    topic: 'Satz von Rice (Halteverhalten)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass die folgende Sprache unentscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ hält auf keiner Eingabe}\\}$$',
    hints: [
      'Welche Funktion liegt als einzige in $S$? Die überall undefinierte Funktion $u$ mit $u(w) = \\bot$ für alle $w \\in \\Sigma^*$!',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\forall w \\in \\Sigma^* : f(w) = \\bot\\}$.',
      '**Schritt 2:** $L(S) = \\{\\langle M \\rangle \\mid \\forall w \\in \\Sigma^* : M \\text{ hält auf } w \\text{ nicht}\\} = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die auf jeder Eingabe sofort in eine Endlosschleife geht, berechnet $u \\in S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die jede Eingabe sofort akzeptiert, liegt nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-orig-7',
    title: 'Leerheitsproblem $L_{\\emptyset} = \\{\\langle M \\rangle \\mid L(M) = \\emptyset\\}$',
    topic: 'Satz von Rice',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie mit Hilfe des **Satzes von Rice**, dass die folgende Sprache unentscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid L(M) \\text{ ist leer}\\}$$',
    hints: [
      '$L(M) = \\emptyset$ bedeutet $f(w) \\neq 1$ für alle $w \\in \\Sigma^*$ (nicht $f(w) = 0$, denn $M$ darf auch nicht halten!).',
    ],
    solutionSteps: [
      '**Schritt 1:** Definiere $S := \\{f \\in \\mathcal{R} \\mid \\forall w \\in \\Sigma^* : f(w) \\neq 1\\}$.',
      '**Schritt 2 ($L(S) = L$):**\n$$\\begin{aligned} L(S) &= \\{\\langle M \\rangle \\mid M \\text{ berechnet ein } f \\in S\\} \\\\ &= \\{\\langle M \\rangle \\mid M \\text{ gibt auf keiner Eingabe } 1 \\text{ aus}\\} \\\\ &= \\{\\langle M \\rangle \\mid L(M) = \\emptyset\\} = L. \\end{aligned}$$',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die jede Eingabe sofort verwirft ($f(w) = 0$), liegt in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die jede Eingabe sofort akzeptiert ($f(w) = 1$), liegt nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
    commonPitfalls: [
      'Unbedingt $f(w) \\neq 1$ statt $f(w) = 0$ schreiben, damit TMs, die auf manchen Eingaben in eine Endlosschleife gehen ($f(w) = \\bot$), ebenfalls erfasst sind!',
    ],
  },
  {
    id: 'rice-orig-8a',
    title: 'TM akzeptiert alle gültigen Kodierungen von Adjazenzmatrizen',
    topic: 'Satz von Rice',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass folgende Sprache unentscheidbar ist (nutzen Sie ggf. den Satz von Rice):\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert alle gültigen Kodierungen von Adjazenzmatrizen}\\}$$\n\nEine gültige Kodierung einer Adjazenzmatrix ist die zeilenweise Aneinanderreihung ihrer Einträge über $\\{0, 1\\}$.',
    hints: [
      'Ist die Menge $A_{\\text{adj}}$ aller gültigen Kodierungen von Adjazenzmatrizen nichtleer? Ja (z. B. `0` für einen 1-Knoten-Graphen)!',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **unentscheidbar** (Satz von Rice). Sei $A_{\\text{adj}} \\subseteq \\{0, 1\\}^*$ die (nichtleere) Menge aller gültigen Adjazenzmatrix-Kodierungen.',
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\forall w \\in A_{\\text{adj}} : f(w) = 1\\}$.',
      '**Schritt 2:** $L(S) = \\{\\langle M \\rangle \\mid \\forall w \\in A_{\\text{adj}} : w \\in L(M)\\} = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die jede Eingabe akzeptiert, liegt in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die jede Eingabe verwirft, akzeptiert kein Wort aus $A_{\\text{adj}}$ und liegt nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-orig-8b',
    title: 'TM entscheidet die Diagonalsprache $D$',
    topic: 'Entscheidbarer Sonderfall ($L = \\emptyset$)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ entscheidet die Diagonalsprache } D\\}$$',
    hints: [
      'Existiert überhaupt eine Turingmaschine, die die Diagonalsprache $D$ entscheidet?',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **entscheidbar**.',
      '**Beweis:** Da die Diagonalsprache $D$ laut Vorlesung unentscheidbar ist, existiert keine Turingmaschine $M$, die $D$ entscheidet. Somit gilt $L = \\emptyset$. Die leere Sprache ist entscheidbar.',
    ],
  },
  {
    id: 'rice-orig-8c',
    title: 'TM berechnet eine partielle Funktion',
    topic: 'Entscheidbarer Sonderfall ($L = G$)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ berechnet eine partielle Funktion}\\}$$',
    hints: [
      'Erinnere dich: Auch totale Funktionen sind partielle Funktionen!',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **entscheidbar**.',
      '**Beweis:** Jede Turingmaschine $M$ berechnet per Definition eine partielle Funktion $f_M : \\Sigma^* \\to \\Sigma^* \\cup \\{\\bot\\}$ (totale Funktionen sind ein Spezialfall partieller Funktionen). Daher gilt $L = G$ (Menge aller Gödelnummern). Da $G$ entscheidbar ist, ist $L$ entscheidbar.',
    ],
  },
  {
    id: 'rice-orig-9a',
    title: 'Schnitt mit den Gödelnummern $L(M) \\cap G \\neq \\emptyset$',
    topic: 'Satz von Rice',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass folgende Sprache unentscheidbar ist ($G$ ist die Menge aller gültigen Gödelnummern):\n\n$$L = \\{\\langle M \\rangle \\mid L(M) \\cap G \\neq \\emptyset\\}$$',
    hints: [
      'Definiere $S := \\{f \\in \\mathcal{R} \\mid \\exists w \\in G : f(w) = 1\\}$ und nutze die beiden Standard-TMs (alles akzeptieren vs. alles verwerfen).',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\exists w \\in G : f(w) = 1\\}$.',
      '**Schritt 2:** $L(S) = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert mind. eine Gödelnummer}\\} = \\{\\langle M \\rangle \\mid L(M) \\cap G \\neq \\emptyset\\} = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Da $G \\neq \\emptyset$, akzeptiert die TM mit $L(M) = \\Sigma^*$ mindestens eine Gödelnummer $\\implies f_M \\in S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM mit $L(M) = \\emptyset$ liegt nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-orig-9b',
    title: 'Mindestens 40% Nicht-Halte-Anteil für jede Wortlänge $n$',
    topic: 'Satz von Rice (Halteverhalten)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass folgende Sprache unentscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid \\text{für alle } n \\in \\mathbb{N} \\text{ hält } M \\text{ auf mindestens } 40\\% \\text{ der Eingaben der Länge } n \\text{ nicht}\\}$$',
    hints: [
      'Nicht-Halten bedeutet $f(w) = \\bot$. Die TM, die nie hält, erreicht $100\\% \\ge 40\\%$; die TM, die immer hält, erreicht $0\\% < 40\\%$.',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\forall n \\in \\mathbb{N} : |\\{w \\in \\{0, 1\\}^n \\mid f(w) = \\bot\\}| \\ge 0{,}4 \\cdot 2^n\\}$.',
      '**Schritt 2:** Da $f_M(w) = \\bot \\iff M$ hält auf $w$ nicht, gilt $L(S) = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die auf keiner Eingabe hält (überall undefinierte Funktion $u$), erreicht für jedes $n \\in \\mathbb{N}$ einen Anteil von $100\\% \\ge 40\\%$ $\\implies u \\in S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die auf jeder Eingabe sofort hält, erreicht Anteil $0\\% < 40\\%$ $\\implies f_M \\notin S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-orig-10b',
    title: 'Warum ist Rice auf $L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert } \\langle M \\rangle\\}$ nicht anwendbar?',
    topic: 'Grenzen des Satzes von Rice',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie die Sprache\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert } \\langle M \\rangle\\}.$$\n\nZeigen Sie präzise, warum der **Satz von Rice** auf $L$ **nicht anwendbar** ist (obwohl $L$ unentscheidbar ist).',
    hints: [
      'Gib zwei TMs $M_1, M_2$ an, die **exakt dieselbe Funktion** berechnen ($f_{M_1} = f_{M_2}$, erzeugt durch unerreichbare Dummy-Zustände), sodass $\\langle M_1 \\rangle \\in L$, aber $\\langle M_2 \\rangle \\notin L$!',
    ],
    solutionSteps: [
      '**Voraussetzung des Satzes von Rice:** Es müsste eine Menge $S \\subseteq \\mathcal{R}$ geben mit $L = L(S)$. Dann müssten je zwei TMs $M_1, M_2$ mit derselben berechneten Funktion ($f_{M_1} = f_{M_2}$) entweder beide in $L$ oder beide außerhalb von $L$ liegen.',
      '**Gegenbeispiel:** Betrachte eine TM $M_1$, die alle Wörter der Länge $\\le c$ akzeptiert, wobei die Konstante $c$ so groß gewählt wird, dass $|\\langle M_1 \\rangle| \\le c$ gilt (da die Beschreibungslänge von $c$ nur logarithmisch in $c$ wächst, existiert eine solche TM $M_1$). Dann akzeptiert $M_1$ ihre eigene Gödelnummer $\\langle M_1 \\rangle$, also gilt $\\langle M_1 \\rangle \\in L$.',
      'Füge nun $M_1$ genügend viele unerreichbare Dummy-Zustände hinzu, um eine TM $M_2$ mit $|\\langle M_2 \\rangle| > c$ zu erhalten. Dann berechnet $M_2$ dieselbe Funktion ($f_{M_2} = f_{M_1}$), akzeptiert aber ihre eigene Gödelnummer $\\langle M_2 \\rangle$ *nicht*, also $\\langle M_2 \\rangle \\notin L$.',
      '**Fazit:** Die Zugehörigkeit zu $L$ hängt nicht allein von $f_M$, sondern auch von der Kodierung $\\langle M \\rangle$ ab. Somit gibt es kein $S \\subseteq \\mathcal{R}$ mit $L(S) = L$ — der Satz von Rice ist nicht anwendbar.',
    ],
  },
  {
    id: 'rice-orig-11a',
    title: 'Akzeptierte Sprache $L(M)$ ist unentscheidbar',
    topic: 'Satz von Rice',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass folgende Sprache unentscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid L(M) \\text{ ist unentscheidbar}\\}$$',
    hints: [
      'Für $S \\neq \\emptyset$: Welche TM erkennt eine unentscheidbare Sprache? Der Semi-Entscheider für $H_\\varepsilon$ (oder $H$)!',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\{w \\in \\Sigma^* \\mid f(w) = 1\\} \\text{ ist unentscheidbar}\\}$.',
      '**Schritt 2:** $L(S) = \\{\\langle M \\rangle \\mid L(M) \\text{ ist unentscheidbar}\\} = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, welche das spezielle Halteproblem $H_\\varepsilon$ semi-entscheidet, akzeptiert genau die unentscheidbare Sprache $H_\\varepsilon$, liegt also in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die jede Eingabe verwirft, akzeptiert $\\emptyset$ (entscheidbar), liegt also nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-orig-11b',
    title: 'Akzeptierte Sprache $L(M)$ ist semi-entscheidbar',
    topic: 'Entscheidbarer Sonderfall ($L = G$)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Prüfen Sie, ob der Satz von Rice auf folgende Sprache anwendbar ist, und entscheiden Sie über ihre Entscheidbarkeit:\n\n$$L = \\{\\langle M \\rangle \\mid L(M) \\text{ ist semi-entscheidbar}\\}$$',
    hints: [
      'Was gilt für die akzeptierte Sprache $L(M)$ *jeder* Turingmaschine $M$ per Definition?',
    ],
    solutionSteps: [
      '**Behauptung:** Der Satz von Rice ist **nicht anwendbar**; $L$ ist **entscheidbar**.',
      '**Beweis:** Die von einer beliebigen Turingmaschine $M$ akzeptierte Sprache $L(M)$ ist per Definition immer semi-entscheidbar. Damit erfüllt jede gültige TM die Bedingung, d. h. $L = G$ (entspricht $S = \\mathcal{R}$). Da $G$ entscheidbar ist, ist $L$ entscheidbar.',
    ],
  },
  {
    id: 'rice-orig-11c',
    title: 'Akzeptierte Sprache ist exakt $H_{\\text{tot}}$ ($L(M) = H_{\\text{tot}}$)',
    topic: 'Entscheidbarer Sonderfall ($L = \\emptyset$)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Untersuchen Sie, ob der Satz von Rice anwendbar ist und ob die folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid L(M) = H_{\\text{tot}}\\}$$',
    hints: [
      'Ist $H_{\\text{tot}}$ semi-entscheidbar? Nein! Kann es also überhaupt eine TM $M$ mit $L(M) = H_{\\text{tot}}$ geben?',
    ],
    solutionSteps: [
      '**Behauptung:** Der Satz von Rice ist **nicht anwendbar**; $L$ ist **entscheidbar**.',
      '**Beweis:** Da das totale Halteproblem $H_{\\text{tot}}$ nicht semi-entscheidbar ist, existiert keine Turingmaschine $M$ mit $L(M) = H_{\\text{tot}}$. Folglich gilt $L = \\emptyset$ (entspricht $S = \\emptyset$). Die leere Sprache ist entscheidbar.',
    ],
  },
  {
    id: 'rice-orig-11e',
    title: 'Akzeptierte Sprache umfasst $H_{\\text{tot}}$ ($L(M) \\supseteq H_{\\text{tot}}$)',
    topic: 'Satz von Rice',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Untersuchen Sie, ob der Satz von Rice anwendbar ist und ob die folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid L(M) \\supseteq H_{\\text{tot}}\\}$$',
    hints: [
      'Anders als bei $L(M) = H_{\\text{tot}}$ existiert sehr wohl eine TM mit $L(M) \\supseteq H_{\\text{tot}}$ — z. B. $L(M) = \\Sigma^*$!',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **unentscheidbar** (Satz von Rice).',
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\forall w \\in H_{\\text{tot}} : f(w) = 1\\}$.',
      '**Schritt 2:** Es gilt $L(S) = \\{\\langle M \\rangle \\mid H_{\\text{tot}} \\subseteq L(M)\\} = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM mit $L(M) = \\Sigma^*$ erfüllt $\\Sigma^* \\supseteq H_{\\text{tot}}$ und liegt in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM mit $L(M) = \\emptyset$ liegt nicht in $S$ (da $H_{\\text{tot}} \\neq \\emptyset$, z. B. die TM, die sofort hält).',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-orig-11d',
    title: 'TM gibt auf $\\varepsilon$ ihre eigene Zustandszahl aus',
    topic: 'Grenzen des Satzes von Rice',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass der **Satz von Rice** auf die folgende Sprache **nicht anwendbar** ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ gibt auf Eingabe } \\varepsilon \\text{ die Anzahl der Zustände von } M \\text{ aus}\\}$$',
    hints: [
      'Konstruiere eine TM $M$ mit $n$ Zuständen, die auf $\\varepsilon$ die Zahl $n$ ausgibt ($\\langle M \\rangle \\in L$), und füge einen unerreichbaren Dummy-Zustand hinzu!',
    ],
    solutionSteps: [
      '**Schritt 1 ($L \\neq \\emptyset$):** Eine feste Zahl $n$ lässt sich in Binärdarstellung mithilfe von $\\mathcal{O}(\\log n)$ Zuständen auf das Band schreiben. Wählt man $n$ groß genug und füllt mit unerreichbaren Zuständen auf genau $n$ Zustände auf, erhält man eine TM $M$ mit $|Q_M| = n$ und Ausgabe $n$ auf $\\varepsilon$, also $\\langle M \\rangle \\in L$.',
      '**Schritt 2 (Zwei äquivalente TMs mit verschiedener Zugehörigkeit):** Füge $M$ einen weiteren unerreichbaren Zustand hinzu, um $M\'$ mit $n + 1$ Zuständen zu erhalten. Dann gilt $f_M = f_{M\'}$ (identische Funktion!), aber $\\langle M \\rangle \\in L$ und $\\langle M\' \\rangle \\notin L$ (da $M\'$ weiterhin $n \\neq n + 1$ ausgibt).',
      '**Fazit:** Es existiert kein $S \\subseteq \\mathcal{R}$ mit $L(S) = L$; der Satz von Rice ist nicht anwendbar.',
    ],
    commonPitfalls: [
      'Um zu zeigen, dass Rice *nicht* anwendbar ist, genügt nicht nur der Satz „das ist syntaktisch“ — in Klausuren werden zwei konkrete TMs $M, M\'$ mit $f_M = f_{M\'}$, aber $\\langle M \\rangle \\in L$ und $\\langle M\' \\rangle \\notin L$ erwartet!',
    ],
  },
  {
    id: 'rice-orig-proof',
    title: 'Standardbeweis: Der Satz von Rice (Unterprogrammtechnik von $H_\\varepsilon$)',
    topic: 'Satz von Rice (Standardbeweis)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie den **Satz von Rice** (Satz 2.15): Sei $\\mathcal{R}$ die Menge aller TM-berechenbaren partiellen Funktionen und $\\emptyset \\subsetneq S \\subsetneq \\mathcal{R}$. Zeigen Sie mithilfe der **Unterprogrammtechnik** vom speziellen Halteproblem $H_\\varepsilon$, dass\n\n$$L(S) = \\{\\langle M \\rangle \\mid M \\text{ berechnet eine Funktion aus } S\\}$$\n\nnicht entscheidbar ist.',
    hints: [
      'Betrachte die überall undefinierte Funktion $u \\in \\mathcal{R}$ ($u(w) = \\bot$ für alle $w$). Nimm o. B. d. A. $u \\notin S$ an (warum darfst du das?).',
      'Wähle ein $f_0 \\in S$ (mit TM $M_{f_0}$) und baue zu $\\langle M \\rangle$ eine TM $M^*$, die auf jeder Eingabe $y$ erst $M(\\varepsilon)$ simuliert und bei Halt $M_{f_0}(y)$ ausführt!',
    ],
    solutionSteps: [
      '**Reduktion auf $u \\notin S$:** Sei $u \\in \\mathcal{R}$ die überall undefinierte Funktion. Gilt $u \\in S$, so betrachte stattdessen $\\overline{S} := \\mathcal{R} \\setminus S$ (ebenfalls nicht-trivial, mit $u \\notin \\overline{S}$). Da $G$ entscheidbar ist, ist $L(S)$ genau dann entscheidbar, wenn $L(\\overline{S}) = G \\setminus L(S)$ entscheidbar ist. Wir nehmen daher o. B. d. A. $u \\notin S$ an.',
      '**Widerspruchsannahme:** Angenommen, $M_S$ entscheidet $L(S)$. Da $S \\neq \\emptyset$, gibt es eine Funktion $f_0 \\in S$ und eine zugehörige TM $M_{f_0}$. Wir konstruieren einen Entscheider $M_\\varepsilon$ für $H_\\varepsilon$.',
      '**Konstruktion von $M_\\varepsilon$ bei Eingabe $x$:**\n1. Falls $x \\notin G$, verwirf sofort.\n2. Für $x = \\langle M \\rangle$: Konstruiere $\\langle M^* \\rangle$ einer TM $M^*$, die bei Eingabe $y$ zunächst $y$ auf einem zweiten Band sichert, dann $M$ auf der leeren Eingabe $\\varepsilon$ simuliert und — falls diese Simulation terminiert — anschließend $M_{f_0}$ auf $y$ ausführt und deren Ausgabe übernimmt.\n3. Rufe $M_S(\\langle M^* \\rangle)$ auf und übernimm dessen Antwort.\nDie Konstruktion von $\\langle M^* \\rangle$ aus $\\langle M \\rangle$ und der festen Maschine $M_{f_0}$ ist berechenbar.',
      '**Korrektheit:**\n- $\\langle M \\rangle \\in H_\\varepsilon \\implies M$ hält auf $\\varepsilon \\implies \\forall y : f_{M^*}(y) = f_0(y) \\implies f_{M^*} = f_0 \\in S \\implies \\langle M^* \\rangle \\in L(S) \\implies M_S$ und $M_\\varepsilon$ akzeptieren.\n- $\\langle M \\rangle \\notin H_\\varepsilon \\implies M$ hält auf $\\varepsilon$ nicht $\\implies \\forall y : f_{M^*}(y) = \\bot \\implies f_{M^*} = u \\notin S \\implies \\langle M^* \\rangle \\notin L(S) \\implies M_S$ und $M_\\varepsilon$ verwerfen.',
      '**Widerspruch:** $M_\\varepsilon$ entscheidet das unentscheidbare Problem $H_\\varepsilon$. Also ist $L(S)$ unentscheidbar.',
    ],
    commonPitfalls: [
      'Vergiss nicht die o. B. d. A.-Annahme $u \\notin S$ sauber über $L(\\mathcal{R} \\setminus S) = G \\setminus L(S)$ zu begründen!',
      'Beachte: $M^*$ simuliert $M$ auf $\\varepsilon$ und danach $M_{f_0}$ auf der Eingabe $y$ (nicht auf $\\varepsilon$!), damit $f_{M^*}$ tatsächlich exakt mit $f_0$ übereinstimmt.',
    ],
  },
  {
    id: 'rice-gen-1a',
    title: 'Akzeptierte Sprache $L(M)$ ist regulär',
    topic: 'Satz von Rice (Sprachklassen)',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass die folgende Sprache unentscheidbar ist:\n\n$$L_{\\text{reg}} = \\{\\langle M \\rangle \\mid L(M) \\text{ ist regulär}\\}$$',
    hints: [
      'Für $S \\neq \\mathcal{R}$: Welche konkrete nicht-reguläre Sprache lässt sich von einer TM erkennen (z. B. $\\{0^n 1^n \\mid n \\ge 0\\}$)?',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\{w \\in \\Sigma^* \\mid f(w) = 1\\} \\text{ ist regulär}\\}$.',
      '**Schritt 2:** Es gilt $L(S) = \\{\\langle M \\rangle \\mid L(M) \\text{ ist regulär}\\} = L_{\\text{reg}}$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM mit $L(M) = \\emptyset$ (regulär) liegt in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die Sprache $\\{0^n 1^n \\mid n \\ge 0\\}$ ist entscheidbar (es gibt also eine TM $M_{01}$ mit $L(M_{01}) = \\{0^n 1^n\\}$), aber nicht regulär $\\implies f_{M_{01}} \\notin S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L_{\\text{reg}}$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-gen-1b',
    title: 'Akzeptierte Sprache $L(M)$ ist endlich',
    topic: 'Satz von Rice (Sprachklassen)',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass die folgende Sprache unentscheidbar ist:\n\n$$L_{\\text{fin}} = \\{\\langle M \\rangle \\mid L(M) \\text{ ist endlich}\\}$$',
    hints: [
      'Gegenbeispiele: $L(M) = \\emptyset$ (endlich $\\in S$) vs. $L(M) = \\Sigma^*$ (unendlich $\\notin S$).',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid |\\{w \\in \\Sigma^* \\mid f(w) = 1\\}| < \\infty\\}$.',
      '**Schritt 2:** Es gilt $L(S) = \\{\\langle M \\rangle \\mid L(M) \\text{ ist endlich}\\} = L_{\\text{fin}}$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM mit $L(M) = \\emptyset$ liegt in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM mit $L(M) = \\Sigma^*$ liegt nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L_{\\text{fin}}$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-gen-2a',
    title: 'Syntaktische Eigenschaft: TM hat höchstens 17 Zustände',
    topic: 'Grenzen des Satzes von Rice',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Entscheiden und beweisen Sie, ob die folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ hat höchstens } 17 \\text{ Zustände}\\}$$',
    hints: [
      'Lässt sich die Anzahl der Zustände direkt aus der Gödelnummer $\\langle M \\rangle$ ablesen?',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **entscheidbar** (rein syntaktische Eigenschaft).',
      '**Beweis:** Ein Entscheider prüft zunächst, ob die Eingabe eine gültige Gödelnummer $\\langle M \\rangle \\in G$ ist, zählt die in der Kodierung $\\langle M \\rangle$ vorkommenden verschiedenen Zustände und akzeptiert genau dann, wenn deren Anzahl $\\le 17$ beträgt.',
    ],
  },
  {
    id: 'rice-gen-2b',
    title: 'Existenz einer äquivalenten TM mit höchstens 17 Zuständen',
    topic: 'Satz von Rice (Minimalgröße)',
    difficulty: 'Knifflig',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Entscheiden und beweisen Sie, ob die folgende Sprache entscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid \\text{Es gibt eine zu } M \\text{ äquivalente TM } M\' \\text{ mit höchstens } 17 \\text{ Zuständen}\\}$$',
    hints: [
      'Achtung! Hier geht es nicht um die Zustandszahl von $M$ selbst, sondern um eine Eigenschaft der **berechneten Funktion** $f_M$ — wie viele verschiedene TMs mit $\\le 17$ Zuständen gibt es (bis auf Umbenennung)? Nur endlich viele!',
    ],
    solutionSteps: [
      '**Behauptung:** $L$ ist **unentscheidbar** (Satz von Rice).',
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\exists \\text{ TM } M\' \\text{ mit } |Q_{M\'}| \\le 17 \\text{ und } f_{M\'} = f\\}$.',
      '**Schritt 2:** Da $M$ und $M\'$ genau dann äquivalent sind, wenn $f_M = f_{M\'}$, gilt $L(S) = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM mit 2 Zuständen, die sofort akzeptiert, berechnet eine Funktion in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Es gibt (bis auf Umbenennung der Zustände) nur **endlich viele** TMs über $\\Sigma = \\{0, 1\\}$ mit höchstens 17 Zuständen, also ist $S$ endlich. Dagegen ist $\\mathcal{R}$ unendlich (enthält z. B. für jedes $k \\in \\mathbb{N}$ die Indikatorfunktion von $\\{0^k\\}$). Somit gilt $S \\neq \\mathcal{R}$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-gen-3a',
    title: 'TM akzeptiert mindestens ein Palindrom der Länge $\\ge 3$',
    topic: 'Satz von Rice',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass folgende Sprache unentscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert mindestens ein Palindrom der Länge } \\ge 3\\}$$',
    hints: [
      'Formuliere $S$ über $\\exists w \\in \\Sigma^* : |w| \\ge 3 \\land w = w^R \\land f(w) = 1$.',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid \\exists w \\in \\Sigma^* : |w| \\ge 3 \\land w = w^R \\land f(w) = 1\\}$.',
      '**Schritt 2:** $L(S) = \\{\\langle M \\rangle \\mid M \\text{ akzeptiert ein Palindrom der Länge } \\ge 3\\} = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die jede Eingabe akzeptiert, akzeptiert insbesondere das Palindrom `000` $\\implies f_M \\in S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die jede Eingabe verwirft, akzeptiert kein Palindrom $\\implies f_M \\notin S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-gen-3b',
    title: 'Akzeptierte Sprache ist genau $\\{0, 1\\}^* \\setminus \\{010\\}$',
    topic: 'Satz von Rice',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie mit dem **Satz von Rice**, dass folgende Sprache unentscheidbar ist:\n\n$$L = \\{\\langle M \\rangle \\mid L(M) = \\{0, 1\\}^* \\setminus \\{010\\}\\}$$',
    hints: [
      'Achte bei $010 \\notin L(M)$ darauf, $f(010) \\neq 1$ statt $f(010) = 0$ zu schreiben!',
    ],
    solutionSteps: [
      '**Schritt 1:** Sei $S := \\{f \\in \\mathcal{R} \\mid (\\forall w \\in \\Sigma^* \\setminus \\{010\\} : f(w) = 1) \\land f(010) \\neq 1\\}$.',
      '**Schritt 2:** Es gilt $L(S) = \\{\\langle M \\rangle \\mid L(M) = \\Sigma^* \\setminus \\{010\\}\\} = L$.',
      '**Schritt 3 ($S \\neq \\emptyset$):** Die TM, die genau das Wort `010` verwirft und alle anderen Wörter akzeptiert, liegt in $S$.',
      '**Schritt 4 ($S \\neq \\mathcal{R}$):** Die TM, die alle Eingaben akzeptiert ($f(010) = 1$), liegt nicht in $S$.',
      '**Fazit:** Nach dem Satz von Rice ist $L$ unentscheidbar.',
    ],
  },
  {
    id: 'rice-gen-5',
    title: 'Parametrisierter Schnitt $L_{\\cap A} = \\{\\langle M \\rangle \\mid L(M) \\cap A \\neq \\emptyset\\}$',
    topic: 'Satz von Rice (Parametrisiert)',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Sei $A \\subseteq \\{0, 1\\}^*$ eine beliebige Sprache. Wir betrachten\n\n$$L_{\\cap A} = \\{\\langle M \\rangle \\mid L(M) \\cap A \\neq \\emptyset\\}.$$\n\nFür welche Sprachen $A$ ist $L_{\\cap A}$ entscheidbar, und für welche unentscheidbar? Beweisen Sie beide Fälle.',
    hints: [
      'Untersuche die beiden Fälle $A = \\emptyset$ und $A \\neq \\emptyset$. Im zweiten Fall braucht $A$ selbst *nicht* entscheidbar zu sein!',
    ],
    solutionSteps: [
      '**Fall 1 ($A = \\emptyset$ — entscheidbar):** Für jede TM $M$ gilt $L(M) \\cap \\emptyset = \\emptyset$, also $L_{\\cap \\emptyset} = \\emptyset$ (entscheidbar).',
      '**Fall 2 ($A \\neq \\emptyset$ — unentscheidbar mit Satz von Rice):** Es existiert ein Wort $w_0 \\in A$.\n1. Sei $S := \\{f \\in \\mathcal{R} \\mid \\exists w \\in A : f(w) = 1\\}$.\n2. $L(S) = \\{\\langle M \\rangle \\mid L(M) \\cap A \\neq \\emptyset\\} = L_{\\cap A}$.\n3. $S \\neq \\emptyset$: Die TM mit $L(M) = \\Sigma^*$ akzeptiert insbesondere $w_0 \\in A \\implies f_M \\in S$.\n4. $S \\neq \\mathcal{R}$: Die TM mit $L(M) = \\emptyset$ liegt nicht in $S$.\nNach dem Satz von Rice ist $L_{\\cap A}$ für jedes $A \\neq \\emptyset$ unentscheidbar.',
    ],
  },
];
