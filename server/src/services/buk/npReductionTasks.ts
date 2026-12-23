import { BukProofItem, BukProofCollectionMeta } from './types';

export const NP_REDUCTIONS_META: BukProofCollectionMeta = {
  typeId: 'buk_proof_np_reductions',
  title: 'NP-Vollständigkeit & Polynomielle Reduktionen (≤ₚ)',
  shortTitle: 'NP-Vollständigkeit (≤ₚ)',
  description:
    'Polynomielle Reduktionen nach dem 5-Schritte-Kochrezept (Altklausuren, stark NP-schwer, coNP-vollständig, IP-Reduktionen sowie Karps Standardreduktionen aus VL-13–15).',
  wikiSlug: 'buk-cook-levin-np-vollstaendigkeit',
};

export const NP_REDUCTION_TASKS: BukProofItem[] = [
  {
    id: 'npr-orig-1',
    title: 'SMALL CYCLE ist NP-schwer (Reduktion von HAMILTONIAN CYCLE)',
    topic: 'Polynomielle Reduktion (Graphen)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass das folgende Problem **NP-schwer** ist (geben Sie die Reduktionsquelle, Konstruktion, Laufzeit und beide Richtungen der Korrektheit an).',
    problemBoxes: [
      {
        name: 'SMALL CYCLE',
        input: 'Ein ungerichteter Graph $G = (V, E)$.',
        question: 'Gibt es einen einfachen Kreis in $G$, der **genau $10\\%$ aller Knoten** aus $V$ genau einmal enthält?',
      },
    ],
    hints: [
      'Reduziere von **HAMILTONIAN CYCLE**: Füge zu $G$ genau $9|V|$ **isolierte** Knoten hinzu, sodass $|V| = 0{,}1 \\cdot |V\'|$ gilt!',
    ],
    solutionSteps: [
      '**Reduktionsquelle:** HAMILTONIAN CYCLE (HC): Gegeben $G = (V, E)$, gibt es einen einfachen Kreis, der alle $|V|$ Knoten genau einmal besucht? (Bekanntlich NP-vollständig.)',
      '**Konstruktion ($\\text{HC} \\le_p \\text{SMALL CYCLE}$):** Zu einer HC-Instanz $G = (V, E)$ konstruieren wir $G\' = (V\', E\')$ aus einer Kopie von $G$ zusammen mit $9|V|$ neuen, **isolierten** Knoten (keine neuen Kanten, also $|V\'| = 10|V|$ und $E\' = E$).',
      '**Polynomielle Laufzeit:** Das Kopieren von $G$ und Hinzufügen von $9|V|$ isolierten Knoten (Erweiterung der Adjazenzmatrix auf $10|V| \\times 10|V|$ mit Nullen) benötigt Zeit $\\mathcal{O}(|V|^2)$, also polynomiell in der Eingabegröße.',
      '**Korrektheit ($\\Rightarrow$):** Hat $G$ einen Hamiltonkreis, existiert dieser Kreis unverändert in $G\'$ und enthält genau $|V| = \\frac{1}{10}|V\'| = 10\\%$ der Knoten von $G\'$. Also ist $G\'$ eine JA-Instanz für SMALL CYCLE.',
      '**Korrektheit ($\\Leftarrow$):** Besitzt $G\'$ einen einfachen Kreis über genau $10\\%$ der Knoten (also $|V|$ Knoten), so kann keiner der $9|V|$ isolierten Knoten Teil des Kreises sein (Grad $0$). Der Kreis liegt folglich komplett in der Kopie von $G$ und besucht alle $|V|$ Knoten von $G$ genau einmal $\\implies$ Hamiltonkreis in $G$.',
    ],
    commonPitfalls: [
      'Reduktionsrichtung beachten: Für NP-Schwere von SMALL CYCLE muss $\\text{HC} \\le_p \\text{SMALL CYCLE}$ gezeigt werden — nicht umgekehrt!',
    ],
  },
  {
    id: 'npr-orig-2',
    title: 'FEEDBACK VERTEX SET ist NP-vollständig (Reduktion von VERTEX COVER)',
    topic: 'Polynomielle Reduktion (Graphen)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass **FEEDBACK VERTEX SET (FVS)** NP-vollständig ist. Reduzieren Sie für die NP-Schwere von **VERTEX COVER**.',
    problemBoxes: [
      {
        name: 'FEEDBACK VERTEX SET (FVS)',
        input: 'Gerichteter Graph $D = (V, A)$ und eine natürliche Zahl $k \\in \\mathbb{N}$.',
        question:
          'Existiert eine Teilmenge $F \\subseteq V$ mit $|F| \\le k$, sodass $F$ mindestens einen Knoten aus jedem gerichteten Kreis in $D$ enthält?',
      },
    ],
    hints: [
      'Ersetze jede ungerichtete Kante $\\{u, v\\} \\in E$ durch die beiden antiparallelen gerichteten Kanten $(u, v)$ und $(v, u)$ (einen gerichteten 2-Kreis)!',
    ],
    solutionSteps: [
      '**1. $\\text{FVS} \\in \\text{NP}$:** Zertifikat ist $F \\subseteq V$ als Bitvektor der Länge $|V|$. Der Verifizierer prüft $|F| \\le k$, entfernt $F$ aus $D$ und prüft mittels DFS in $\\mathcal{O}(|V| + |A|)$, ob $D - F$ azyklisch ist.',
      '**2. Konstruktion ($\\text{VC} \\le_p \\text{FVS}$):** Gegeben eine VERTEX-COVER-Instanz $(G = (V, E), k)$, konstruiere $(D = (V, A), k)$ mit derselben Knotenmenge $V$, demselben $k$ und der gerichteten Kantenmenge:\n$$A := \\{(u, v), (v, u) \\mid \\{u, v\\} \\in E\\}.$$',
      '**3. Polynomielle Laufzeit:** Jede Kante in $E$ erzeugt genau $2$ gerichtete Kanten in $A$; die Transformation läuft in $\\mathcal{O}(|V| + |E|)$.',
      '**4. Korrektheit:**\n- **($\\Rightarrow$):** Ist $C \\subseteq V$ ($|C| \\le k$) ein Vertex Cover von $G$, so trifft $C$ jede Kante $\\{u, v\\} \\in E$ und damit jede gerichtete Kante $(u, v) \\in A$. Insbesondere enthält $C$ mindestens einen Knoten aus jedem gerichteten Kreis in $D$ (da jeder Kreis mindestens eine Kante nutzt) $\\implies C$ ist ein FVS der Größe $\\le k$.\n- **($\\Leftarrow$):** Ist $F \\subseteq V$ ($|F| \\le k$) ein FVS in $D$, dann bildet jede Kante $\\{u, v\\} \\in E$ in $D$ den gerichteten 2-Kreis $u \\to v \\to u$. Folglich muss $F$ mindestens einen der beiden Knoten $u$ oder $v$ enthalten ($u \\in F \\lor v \\in F$) $\\implies F$ ist ein Vertex Cover der Größe $\\le k$ in $G$.',
    ],
  },
  {
    id: 'npr-orig-3',
    title: 'COLORING ist NP-schwer (via ALLOCATING RADIO STATION FREQUENCIES)',
    topic: 'Polynomielle Reduktion (Geometrie → Graph)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mittels einer polynomiellen Reduktion **$\\text{ARSF} \\le_p \\text{COLORING}$**, dass **COLORING** NP-schwer ist (Sie dürfen voraussetzen, dass ARSF NP-schwer ist).',
    problemBoxes: [
      {
        name: 'ALLOCATING RADIO STATION FREQUENCIES (ARSF)',
        input: '$n$ Radiostationen als Punkte $P_1, \\dots, P_n \\in \\mathbb{N}^2$, Zahl $f \\in \\mathbb{N}$ möglicher Frequenzen, Sendungsreichweite $r \\in \\mathbb{N}$.',
        question:
          'Lassen sich den $n$ Stationen Frequenzen aus $\\{1, \\dots, f\\}$ zuweisen, sodass Stationen, deren Sendekreise (Radius $r$) sich überschneiden, verschiedene Frequenzen erhalten?',
      },
      {
        name: 'COLORING',
        input: 'Ungerichteter Graph $G = (V, E)$, Zahl $k \\in \\mathbb{N}$.',
        question: 'Gibt es eine Knotenfärbung $c : V \\to \\{1, \\dots, k\\}$ mit $c(u) \\neq c(v)$ für alle $\\{u, v\\} \\in E$?',
      },
    ],
    hints: [
      'Verbinde $v_i$ und $v_j$ genau dann durch eine Kante, wenn $(x_i - x_j)^2 + (y_i - y_j)^2 \\le 4r^2$ gilt (ohne Quadratwurzeln!). Setze $k := f$.',
    ],
    solutionSteps: [
      '**Konstruktion ($\\text{ARSF} \\le_p \\text{COLORING}$):** Zu $(P_1, \\dots, P_n, f, r)$ mit $P_i = (x_i, y_i)$ konstruieren wir $(G = (V, E), k)$ mit:\n- $V := \\{v_1, \\dots, v_n\\}$,\n- $\\{v_i, v_j\\} \\in E \\iff i \\neq j \\land (x_i - x_j)^2 + (y_i - y_j)^2 \\le (2r)^2$ (genau dann überschneiden sich die beiden Sendekreise vom Radius $r$, da ihr Mittelpunkt-Abstand $\\le 2r$ ist),\n- $k := f$.',
      '**Polynomielle Laufzeit:** Für alle $\\binom{n}{2}$ Punktpaare wird eine rein ganzzahlige Ungleichung (ohne Wurzeln!) ausgewertet $\\implies \\mathcal{O}(n^2 \\cdot |I|^2)$, deterministisch polynomiell.',
      '**Korrektheit:**\n- **($\\Rightarrow$):** Eine gültige Frequenzzuweisung $\\text{freq} : \\{1, \\dots, n\\} \\to \\{1, \\dots, f\\}$ definiert durch $c(v_i) := \\text{freq}(i)$ eine gültige $k$-Färbung von $G$, da benachbarte Knoten sich überschneidende Sendekreise haben.\n- **($\\Leftarrow$):** Analog definiert jede gültige $k$-Färbung $c$ von $G$ eine konfliktfreie Frequenzzuweisung mit $f = k$ Frequenzen.',
    ],
    commonPitfalls: [
      'Abstandsbedingung unbedingt **quadriert** als $(x_i - x_j)^2 + (y_i - y_j)^2 \\le 4r^2$ prüfen (ganzzahlig, exakt, keine Quadratwurzel-Rundungsfehler)!',
    ],
  },
  {
    id: 'npr-orig-4',
    title: 'NUMMERIERUNG ist NP-vollständig (Reduktion von VERTEX COVER)',
    topic: 'Polynomielle Reduktion (Graphen)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Untersuchen Sie das Problem **NUMMERIERUNG**:\n\n1. Ist $G = C_8$ (Kreis auf 8 Knoten), $L = \\langle 0,0,0,0,1,1,1,1 \\rangle$, $S = 0$ eine JA-Instanz?\n2. Zeigen Sie: $\\text{NUMMERIERUNG} \\in \\text{NP}$.\n3. Zeigen Sie: $\\text{VERTEX COVER} \\le_p \\text{NUMMERIERUNG}$.',
    problemBoxes: [
      {
        name: 'NUMMERIERUNG',
        input: 'Ungerichteter Graph $G = (V_G, E_G)$ mit $n$ Knoten, Liste $L = \\langle a_1, \\dots, a_n \\rangle$ mit $a_i \\in \\{0, 1, 2, 3\\}$, ganze Zahl $S$.',
        question: 'Gibt es eine Bijektion $f : V_G \\to L$ mit $\\sum_{\\{u, v\\} \\in E_G} f(u) \\cdot f(v) \\le S$?',
      },
    ],
    hints: [
      'Für $\\text{VC} \\le_p \\text{NUMMERIERUNG}$: Setze $G := H$, $L := \\langle k\\text{-mal } 0,\\; (n-k)\\text{-mal } 1 \\rangle$ und $S := 0$!',
    ],
    solutionSteps: [
      '**1. Instanz $C_8$:** **JA** — nummeriert man die 8 Knoten entlang des Kreises abwechselnd mit $0, 1, 0, 1, 0, 1, 0, 1$, trägt jede Kante ein Produkt $0 \\cdot 1 = 0$, also Summe $0 \\le S$.',
      '**2. $\\text{NUMMERIERUNG} \\in \\text{NP}$:** Zertifikat ist die Zuordnung $f : V_G \\to \\{0, 1, 2, 3\\}$ (Länge $2n$ Bits). Der Verifizierer prüft, ob die Häufigkeiten der Werte $0, 1, 2, 3$ in $f$ exakt mit $L$ übereinstimmen (Bijektion) und berechnet $\\sum_{\\{u, v\\} \\in E_G} f(u)f(v) \\le S$ in $\\mathcal{O}(|V_G| + |E_G|)$.',
      '**3. $\\text{VC} \\le_p \\text{NUMMERIERUNG}$:** Gegeben $(H = (V_H, E_H), k)$ mit $n = |V_H|$ (falls $k > n$, setze $k := n$). Konstruiere $G := H$, $L := \\langle \\underbrace{0, \\dots, 0}_{k\\text{-mal}}, \\underbrace{1, \\dots, 1}_{(n-k)\\text{-mal}} \\rangle$ und $S := 0$. Laufzeit $\\mathcal{O}(|V_H| + |E_H|)$.\n- **($\\Rightarrow$):** Hat $H$ ein Vertex Cover $C$ mit $|C| \\le k$, ergänze $C$ beliebig auf Größe $k$ zu $C\'$ und setze $f(v) = 0$ für $v \\in C\'$ und $f(v) = 1$ für $v \\notin C\'$. Da jede Kante mind. einen Knoten in $C\'$ berührt, ist $f(u)f(v) = 0$ auf jeder Kante $\\implies \\sum = 0 \\le S$.\n- **($\\Leftarrow$):** Gilt $\\sum f(u)f(v) \\le 0$ mit $f(v) \\in \\{0, 1\\}$, so ist $f(u)f(v) = 0$ für jede Kante, d. h. $f(u) = 0 \\lor f(v) = 0$. Somit bildet $C := \\{v \\in V_H \\mid f(v) = 0\\}$ ein Vertex Cover der Größe genau $k$.',
    ],
  },
  {
    id: 'npr-orig-5',
    title: 'Stark NP-vollständig $\\le_p$ schwach NP-vollständig?',
    topic: 'Stark vs. schwach NP-vollständig',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie:\n\n*Jedes stark NP-vollständige Problem lässt sich auf jedes schwach NP-vollständige Problem polynomiell reduzieren.*',
    hints: [
      'Nutze direkt die Definition von **NP-vollständig** ($A \\in \\text{NP}$ und $B$ NP-schwer)!',
    ],
    solutionSteps: [
      '**Behauptung:** Die Aussage ist **WAHR**!',
      '**Beweis:** Sei $A$ ein stark NP-vollständiges und $B$ ein schwach NP-vollständiges Problem. Per Definition der NP-Vollständigkeit gilt insbesondere $A \\in \\text{NP}$ und $B$ ist **NP-schwer**, d. h. $\\forall L \\in \\text{NP} : L \\le_p B$. Für $L := A$ folgt unmittelbar $A \\le_p B$.',
      '**Intuition (kein Widerspruch!):** Selbst wenn $B$ einen pseudo-polynomiellen Algorithmus besitzt, ergibt dies keinen Polynomialzeitalgorithmus für $A$, weil die polynomielle Reduktion $f : A \\to B$ in polynomieller Zeit **exponentiell große Zahlen** (mit nur polynomiell vielen Bits!) erzeugen darf (vgl. $\\text{3-SAT} \\le_p \\text{SUBSET-SUM}$).',
    ],
  },
  {
    id: 'npr-orig-6a',
    title: 'Reduktion $\\text{CLIQUE} \\le_p \\text{INDEPENDENT SET}$',
    topic: 'Karps Klassiker',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Geben Sie eine polynomielle Reduktion **$\\text{CLIQUE} \\le_p \\text{INDEPENDENT SET}$** an und beweisen Sie deren Korrektheit und Laufzeit.',
    hints: [
      'Bilde den **Komplementgraphen** $\\overline{G}$ bei gleichem Parameter $k$.',
    ],
    solutionSteps: [
      '**Konstruktion:** Aus einer CLIQUE-Instanz $(G = (V, E), k)$ konstruiere die INDEPENDENT-SET-Instanz $(\\overline{G} = (V, \\overline{E}), k)$ mit dem Komplementgraphen $\\overline{E} := \\{\\{u, v\\} \\mid u, v \\in V,\\; u \\neq v,\\; \\{u, v\\} \\notin E\\}$.',
      '**Polynomielle Laufzeit:** Das Invertieren aller Nicht-Diagonaleinträge der Adjazenzmatrix von $G$ läuft in $\\mathcal{O}(|V|^2)$.',
      '**Korrektheit:** Eine Knotenmenge $C \\subseteq V$ ($|C| \\ge k$) ist genau dann eine Clique in $G$ ($\\forall u \\neq v \\in C : \\{u, v\\} \\in E$), wenn $\\forall u \\neq v \\in C : \\{u, v\\} \\notin \\overline{E}$ gilt — also genau dann, wenn $C$ ein Independent Set der Größe $\\ge k$ in $\\overline{G}$ ist.',
    ],
  },
  {
    id: 'npr-orig-6b',
    title: 'Reduktion $\\text{INDEPENDENT SET} \\le_p \\text{VERTEX COVER}$',
    topic: 'Karps Klassiker',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Geben Sie eine polynomielle Reduktion **$\\text{INDEPENDENT SET} \\le_p \\text{VERTEX COVER}$** an und beweisen Sie deren Korrektheit und Laufzeit.',
    hints: [
      '$I \\subseteq V$ ist genau dann ein Independent Set in $G$, wenn das Komplement $V \\setminus I$ ein Vertex Cover in $G$ ist ($k\' := |V| - k$)!',
    ],
    solutionSteps: [
      '**Konstruktion:** Aus einer INDEPENDENT-SET-Instanz $(G = (V, E), k)$ konstruiere für $k \\le |V|$ die VERTEX-COVER-Instanz $(G, |V| - k)$ (für $k > |V|$ eine feste NEIN-Instanz, z. B. $K_2$ mit $k\' = 0$). Laufzeit $\\mathcal{O}(|V| + |E|)$.',
      '**Korrektheit:** Für jede Teilmenge $I \\subseteq V$ gilt:\n$$\\begin{aligned} I \\text{ ist Independent Set in } G &\\iff \\forall \\{u, v\\} \\in E : \\neg(u \\in I \\land v \\in I) \\\\ &\\iff \\forall \\{u, v\\} \\in E : u \\in V \\setminus I \\lor v \\in V \\setminus I \\\\ &\\iff V \\setminus I \\text{ ist Vertex Cover in } G. \\end{aligned}$$\nZudem gilt $|I| \\ge k \\iff |V \\setminus I| = |V| - |I| \\le |V| - k$.',
    ],
  },
  {
    id: 'npr-orig-7',
    title: 'Einbettung eines Graphen in $\\mathbb{Z}$ mit exakten Kantenlängen ist NP-schwer',
    topic: 'Polynomielle Reduktion (Zahlprobleme)',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie, dass das folgende Problem **NP-schwer** ist.',
    problemBoxes: [
      {
        name: 'Z-EINBETTUNG (DISTANCE EMBEDDING IN Z)',
        input: 'Ungerichteter Graph $G = (V, E)$ und für jede Kante $e \\in E$ eine positive ganze Zahl $L(e) \\in \\mathbb{N}$.',
        question: 'Gibt es eine Einbettung $f : V \\to \\mathbb{Z}$ mit $|f(u) - f(v)| = L(e)$ für alle $e = \\{u, v\\} \\in E$?',
      },
    ],
    hints: [
      'Reduziere von **PARTITION**: Bilde einen **Kreis** $C_n$ aus $n$ Kanten mit Längen $a_1, \\dots, a_n$ — die Teleskopsumme rund um den Kreis muss $0$ ergeben!',
    ],
    solutionSteps: [
      '**Konstruktion ($\\text{PARTITION} \\le_p \\text{Z-EINBETTUNG}$):** Zu einer PARTITION-Instanz $(a_1, \\dots, a_n) \\in \\mathbb{N}^n$ bilde den Kreis $C_n$ mit Knoten $V = \\{v_0, v_1, \\dots, v_{n-1}\\}$ und Kanten $e_i = \\{v_{i-1}, v_{i \\bmod n}\\}$ der Länge $L(e_i) := a_i$ ($i = 1, \\dots, n$). Laufzeit linear.',
      '**Korrektheit ($\\Rightarrow$):** Existiert eine Partition $I \\subseteq \\{1, \\dots, n\\}$ mit $\\sum_{i \\in I} a_i = \\sum_{i \\notin I} a_i$, setze $f(v_0) := 0$ und für $i = 1, \\dots, n-1$: $f(v_i) := f(v_{i-1}) + a_i$ falls $i \\in I$, sonst $f(v_{i-1}) - a_i$. Dann erfüllt jede Kante $e_1, \\dots, e_{n-1}$ die Abstandsgleichung, und für die Schlusskante $e_n$ gilt $f(v_0) - f(v_{n-1}) = \\pm a_n$ wegen der gleichen Teilsummen.',
      '**Korrektheit ($\\Leftarrow$):** Existiert eine gültige Einbettung $f : V \\to \\mathbb{Z}$, setze $\\sigma_i := f(v_{i \\bmod n}) - f(v_{i-1}) \\in \\{+a_i, -a_i\\}$ und $I := \\{i \\mid \\sigma_i = +a_i\\}$. Die Teleskopsumme entlang des Kreises ergibt:\n$$0 = \\sum_{i=1}^n \\bigl(f(v_{i \\bmod n}) - f(v_{i-1})\\bigr) = \\sum_{i \\in I} a_i - \\sum_{i \\notin I} a_i \\implies \\sum_{i \\in I} a_i = \\sum_{i \\notin I} a_i.$$',
    ],
  },
  {
    id: 'npr-orig-8',
    title: 'HAMILTONPFAD $\\in P \\implies$ HAMILTONKREIS $\\in P$ (Turing- vs. Many-One-Reduktion)',
    topic: 'Turing- vs. Karp-Reduktion',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie das Entscheidungsproblem **HAMILTONPFAD**:\n\n1. Zeigen Sie: Liegt **HAMILTONPFAD** in $P$, dann liegt auch **HAMILTONKREIS** in $P$.\n2. Folgt aus Ihrer Konstruktion direkt $\\text{HAMILTONKREIS} \\le_p \\text{HAMILTONPFAD}$? Begründen Sie präzise!',
    problemBoxes: [
      {
        name: 'HAMILTONPFAD (HP)',
        input: 'Ungerichteter Graph $G = (V, E)$ und zwei Knoten $s, t \\in V$.',
        question: 'Gibt es einen einfachen Pfad von $s$ nach $t$, der jeden Knoten aus $V$ genau einmal besucht?',
      },
    ],
    hints: [
      '1. Teste für jede Kante $e = \\{v, w\\} \\in E$, ob $G - e$ einen Hamiltonpfad von $v$ nach $w$ enthält. 2. Wie oft wird das Unterprogramm aufgerufen?',
    ],
    solutionSteps: [
      '**1. Beweis ($\\text{HP} \\in P \\implies \\text{HK} \\in P$):** Sei $A_{\\text{HP}}$ ein Polynomialzeitalgorithmus für HAMILTONPFAD. Bei Eingabe $G = (V, E)$ (für $|V| \\ge 3$) iteriere über alle Kanten $e = \\{v, w\\} \\in E$ und rufe $A_{\\text{HP}}(G - e, v, w)$ auf. Akzeptiere, sobald mindestens ein Aufruf JA liefert; sonst verwirf.\n- **Korrektheit:** Ein Hamiltonkreis enthält mind. eine Kante $e = \\{v, w\\}$, deren Entfernen einen Hamiltonpfad von $v$ nach $w$ in $G - e$ liefert (und umgekehrt schließt $e$ den Pfad zum Kreis).\n- **Laufzeit:** Höchstens $|E|$ Aufrufe von $A_{\\text{HP}}$ $\\implies$ polynomiell.',
      '**2. Folgt direkt $\\text{HK} \\le_p \\text{HP}$? NEIN!** Die Konstruktion führt bis zu $|E|$ Orakel-Aufrufe durch (eine polynomielle **Turing-Reduktion**), während $\\le_p$ (Many-One-/Karp-Reduktion) die Übersetzung in genau **eine einzige** Zielinstanz $(G\', s, t) = f(G)$ verlangt.',
    ],
    commonPitfalls: [
      'Übrigens gilt $\\text{HK} \\le_p \\text{HP}$ dennoch (man spaltet einen festen Knoten $v$ in zwei Kopien $s, t$ mit denselben Nachbarn auf!) — die Frage lautet aber ausdrücklich, ob es aus *dieser* $|E|$-Aufruf-Konstruktion folgt!',
    ],
  },
  {
    id: 'npr-orig-9',
    title: 'Reduktion $\\text{SATISFIABILITY} \\le_p \\text{HITTING SET}$',
    topic: 'Polynomielle Reduktion (Logik → Mengen)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mittels polynomieller Reduktion: **$\\text{SATISFIABILITY} \\le_p \\text{HITTING SET}$**.',
    problemBoxes: [
      {
        name: 'HITTING SET (HS)',
        input: 'Endliche Grundmenge $S$, Mengensystem $\\mathcal{C} \\subseteq \\mathcal{P}(S)$ und $k \\in \\mathbb{N}$.',
        question: 'Gibt es $S\' \\subseteq S$ mit $|S\'| = k$ und $S\' \\cap C \\neq \\emptyset$ für alle $C \\in \\mathcal{C}$?',
      },
    ],
    hints: [
      'Wähle $S := \\{x_1, \\neg x_1, \\dots, x_n, \\neg x_n\\}$, $k := n$, und als Mengen $\\mathcal{C}$ alle Variablenpaare $V_i = \\{x_i, \\neg x_i\\}$ sowie für jede Klausel $C_j$ ihre Literalmenge!',
    ],
    solutionSteps: [
      '**Konstruktion:** Zu einer KNF-Formel $\\varphi = C_1 \\land \\dots \\land C_m$ über Variablen $x_1, \\dots, x_n$ definiere:\n- $S := \\{x_1, \\neg x_1, \\dots, x_n, \\neg x_n\\}$,\n- $k := n$,\n- $\\mathcal{C} := \\{V_1, \\dots, V_n, K_1, \\dots, K_m\\}$ mit $V_i := \\{x_i, \\neg x_i\\}$ und $K_j := \\{\\ell \\mid \\ell \\text{ ist Literal in } C_j\\}$.\n**Polynomielle Laufzeit:** $|S| = 2n$, $|\\mathcal{C}| = n + m$, linear in $|\\varphi|$.',
      '**Korrektheit ($\\Rightarrow$):** Erfüllt $\\alpha$ die Formel $\\varphi$, wähle $S\' := \\{x_i \\mid \\alpha(x_i) = 1\\} \\cup \\{\\neg x_i \\mid \\alpha(x_i) = 0\\}$. Dann gilt $|S\'| = n = k$, $S\' \\cap V_i \\neq \\emptyset$ für alle $i$, und weil jede Klausel $C_j$ ein wahres Literal enthält, gilt $S\' \\cap K_j \\neq \\emptyset$ für alle $j$.',
      '**Korrektheit ($\\Leftarrow$):** Sei $S\' \\subseteq S$ ein Hitting Set der Größe $n$. Da $V_1, \\dots, V_n$ paarweise disjunkt sind und jede Menge $V_i$ mind. einmal getroffen werden muss, enthält $S\'$ nach dem Schubfachprinzip aus jedem $V_i$ **genau ein** Literal. Dies definiert widerspruchsfrei eine Belegung $\\alpha$ ($\\alpha(x_i) = 1 \\iff x_i \\in S\'$). Da $S\' \\cap K_j \\neq \\emptyset$, enthält jede Klausel $C_j$ ein unter $\\alpha$ wahres Literal $\\implies \\varphi \\in \\text{SAT}$.',
    ],
  },
  {
    id: 'npr-orig-10',
    title: 'Kürzester $s$-$t$-Pfad mit negativen Kantengewichten ist NP-vollständig',
    topic: 'Polynomielle Reduktion (Graphen)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass **KÜRZESTER $s$-$t$-PFAD MIT NEGATIVEN KANTENGEWICHTEN** NP-vollständig ist (inkl. NP-Mitgliedschaft, Reduktion von **HAMILTONIAN PATH**, Laufzeit und Korrektheit).',
    problemBoxes: [
      {
        name: 'KÜRZESTER s-t-PFAD MIT NEGATIVEN KANTENGEWICHTEN',
        input: 'Ungerichteter Graph $G = (V, E)$, Knoten $s, t \\in V$, Gewichtsfunktion $w : E \\to \\mathbb{Z}$, ganze Zahl $k \\in \\mathbb{Z}$.',
        question: 'Gibt es einen einfachen Pfad $P \\subseteq E$ von $s$ nach $t$ mit $w(P) = \\sum_{e \\in P} w(e) \\le k$?',
        note: 'Ein einfacher Pfad besucht jeden Knoten und jede Kante maximal einmal.',
      },
    ],
    hints: [
      'Setze alle Kantengewichte auf $w(e) := -1$ und die Zielschranke auf $k := -(|V| - 1)$!',
    ],
    solutionSteps: [
      '**1. Mitgliedschaft in NP:** Zertifikat ist die Kantenmenge $P \\subseteq E$ als Bitvektor $z \\in \\{0, 1\\}^{|E|}$ (Länge $|E|$, linear). Der Verifizierer prüft Syntax, startet bei $s$ und verfolgt die gewählten Kanten bis $t$ (jeder Knoten max. einmal besucht, $s$ und $t$ Grad $1$, Zwischenknoten Grad $2$, keine sonstigen Kanten in $P$) und prüft $\\sum_{e \\in P} w(e) \\le k$ in $\\mathcal{O}(|V| + |E| \\cdot |I|)$.',
      '**2. Konstruktion ($\\text{HAMILTONIAN PATH} \\le_p \\text{NEG-PATH}$):** Zu einer HP-Instanz $(G = (V, E), s, t)$ setze $G\' := G$, $s\' := s$, $t\' := t$, $w(e) := -1$ für alle $e \\in E$ und $k := -(|V| - 1) = -|V| + 1$.\n**Polynomielle Laufzeit:** $\\mathcal{O}(|V| + |E|)$ (Graph bleibt unverändert, nur Gewichte $-1$ und $k$ werden ergänzt).',
      '**3. Korrektheit:**\n- **($\\Rightarrow$):** Ein Hamiltonpfad $P$ von $s$ nach $t$ in $G$ ist ein einfacher Pfad mit genau $|V| - 1$ Kanten, hat also Gewicht $w(P) = -(|V| - 1) = k \\le k$.\n- **($\\Leftarrow$):** Ein einfacher $s$-$t$-Pfad $P$ in $G\'$ mit $w(P) \\le -(|V| - 1)$ muss wegen $w(e) = -1$ mindestens $|V| - 1$ Kanten enthalten. Da ein einfacher Pfad auf $|V|$ Knoten höchstens $|V| - 1$ Kanten hat, enthält $P$ exakt $|V| - 1$ Kanten und besucht alle $|V|$ Knoten genau einmal $\\implies$ Hamiltonpfad von $s$ nach $t$.',
    ],
    commonPitfalls: [
      'Beachte: Für *beliebige Spaziergänge* mit negativen Kreisen ist Bellman-Ford in $P$ — die NP-Schwere entsteht gerade durch die Forderung nach einem **einfachen Pfad** (keine Knotenwiederholung)!',
    ],
  },
  {
    id: 'npr-orig-11',
    title: 'MINIMUM LEAF SPANNING TREE ist NP-vollständig',
    topic: 'Polynomielle Reduktion (Graphen)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass **MINIMUM LEAF SPANNING TREE (MLST)** NP-vollständig ist (Reduktion von **HAMILTONIAN PATH**).',
    problemBoxes: [
      {
        name: 'MINIMUM LEAF SPANNING TREE (MLST)',
        input: 'Ungerichteter Graph $G = (V, E)$ und eine natürliche Zahl $k \\in \\mathbb{N}$.',
        question: 'Gibt es einen Spannbaum $T$ von $G$ mit maximal $k$ Blättern (Knoten vom Grad $1$ in $T$)?',
      },
    ],
    hints: [
      'Ein Spannbaum mit höchstens $2$ Blättern ist genau ein Hamiltonpfad! Um die Endpunkte auf $s$ und $t$ zu fixieren, hänge je einen neuen Blatt-Knoten $s\'$ an $s$ und $t\'$ an $t$ an!',
    ],
    solutionSteps: [
      '**1. $\\text{MLST} \\in \\text{NP}$:** Zertifikat ist $E_T \\subseteq E$ als Bitvektor der Länge $|E|$. Der Verifizierer prüft $|E_T| = |V| - 1$, Zusammenhang von $(V, E_T)$ per DFS und zählt die Knoten mit Grad $1$ in $T$ ($\\le k$) in $\\mathcal{O}(|V| + |E|)$.',
      '**2. Konstruktion ($\\text{HAMILTONIAN PATH} \\le_p \\text{MLST}$):** Zu $(G = (V, E), s, t)$ füge zwei neue Knoten $s\', t\'$ und zwei Kanten hinzu:\n$$V\' := V \\cup \\{s\', t\'\\}, \\quad E\' := E \\cup \\{\\{s\', s\\}, \\{t, t\'\\}\\}, \\quad k := 2.$$\n**Polynomielle Laufzeit:** $\\mathcal{O}(|V| + |E|)$ (nur 2 Knoten und 2 Kanten ergänzt).',
      '**3. Korrektheit:**\n- **($\\Rightarrow$):** Ist $P$ ein Hamiltonpfad von $s$ nach $t$ in $G$, so ist $P\' = s\' - s - \\dots - t - t\'$ ein Spannbaum von $G\'$, dessen einzige Blätter $s\'$ und $t\'$ sind (genau $2 \\le k$ Blätter).\n- **($\\Leftarrow$):** Sei $T\'$ ein Spannbaum von $G\'$ mit höchstens $2$ Blättern. Da $s\'$ und $t\'$ in $G\'$ bereits Grad $1$ haben, müssen beide zwingend Blätter von $T\'$ sein. Damit hat $T\'$ keine weiteren Blätter, ist also ein einfacher Pfad von $s\'$ nach $t\'$. Entfernen von $s\'$ und $t\'$ liefert einen Hamiltonpfad von $s$ nach $t$ in $G$.',
    ],
  },
  {
    id: 'npr-orig-12',
    title: 'WEIGHTED VERTEX COVER ist stark NP-schwer',
    topic: 'Starke NP-Schwere',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie, dass **WEIGHTED VERTEX COVER** **stark NP-schwer** ist.',
    problemBoxes: [
      {
        name: 'WEIGHTED VERTEX COVER (WVC)',
        input: 'Ungerichteter Graph $G = (V, E)$, Knotengewichte $w : V \\to \\mathbb{N}$, Zahl $k \\in \\mathbb{N}$.',
        question: 'Existiert ein Vertex Cover $C \\subseteq V$ mit $\\sum_{v \\in C} w(v) \\le k$?',
      },
    ],
    hints: [
      'Erinnere dich an die Definition von **stark NP-schwer**: Wähle ein Polynom $q(|I|) := |I|$ und reduziere vom ungewichteten VERTEX COVER mit allen Gewichten $w(v) := 1$!',
    ],
    solutionSteps: [
      '**Behauptung:** WEIGHTED VERTEX COVER ist **stark NP-schwer**.',
      '**Definition & Wahl von $q$:** Ein Problem $X$ ist stark NP-schwer, wenn ein Polynom $q$ existiert, sodass die Restriktion $X_q$ auf Instanzen $I$ mit $\\text{Number}(I) \\le q(|I|)$ NP-schwer ist. Wähle $q(m) := m$.',
      '**Reduktion $\\text{VERTEX COVER} \\le_p \\text{WVC}_q$:** Zu einer ungewichteten VERTEX-COVER-Instanz $(G = (V, E), k)$ (o. B. d. A. $k \\le |V|$) setze alle Knotengewichte auf $w(v) := 1$ und übernehme $G$ und $k$ unverändert.\n- **Zahlenschranke:** Der größte vorkommende Zahlenwert ist $\\text{Number}(I\') = \\max(1, k) \\le |V| \\le |I\'| = q(|I\'|)$, die Zielinstanz liegt also tatsächlich in $\\text{WVC}_q$!\n- **Laufzeit & Korrektheit:** Laufzeit $\\mathcal{O}(|V| + |E|)$; wegen $\\sum_{v \\in C} 1 = |C|$ stimmen die Lösungen eins-zu-eins überein.\nDa VERTEX COVER NP-schwer ist, ist auch $\\text{WVC}_q$ NP-schwer $\\implies$ WVC ist stark NP-schwer.',
    ],
    commonPitfalls: [
      'Für „stark NP-schwer“ reicht *nicht* nur $\\text{VC} \\le_p \\text{WVC}$ — du musst ausdrücklich das Polynom $q$ angeben und nachweisen, dass $\\text{Number}(I\') \\le q(|I\'|)$ für jede erzeugte Instanz gilt!',
    ],
  },
  {
    id: 'npr-orig-13',
    title: 'Reduktion $\\text{DOMINATING SET} \\le_p \\text{INTEGER PROGRAMMING (IP)}$',
    topic: 'Polynomielle Reduktion (Graph → IP)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie **$\\text{DOMINATING SET} \\le_p \\text{INTEGER PROGRAMMING (IP)}$**, indem Sie DOMINATING SET als Integer Program formulieren und Laufzeit sowie Korrektheit beweisen.',
    problemBoxes: [
      {
        name: 'DOMINATING SET',
        input: 'Ungerichteter Graph $G = (V, E)$ und $k \\in \\mathbb{N}$.',
        question: 'Gibt es $D \\subseteq V$ mit $|D| \\le k$, sodass jeder Knoten $v \\in V$ in $D$ liegt oder einen Nachbarn in $D$ hat?',
      },
    ],
    hints: [
      'Führe für jeden Knoten $v \\in V$ eine Variable $x_v \\in \\{0, 1\\}$ ein ($0 \\le x_v \\le 1$, $x_v \\in \\mathbb{Z}$), fordere $x_v + \\sum_{u \\in N(v)} x_u \\ge 1$ für alle $v \\in V$ und $\\sum_{v \\in V} x_v \\le k$!',
    ],
    solutionSteps: [
      '**IP-Formulierung zu $(G = (V, E), k)$:** Führe für jeden Knoten $v \\in V$ eine ganzzahlige Variable $x_v \\in \\mathbb{Z}$ ein mit den Nebenbedingungen:\n$$\\begin{aligned} &0 \\le x_v \\le 1 &&\\forall v \\in V, \\\\ &x_v + \\sum_{u \\in N(v)} x_u \\ge 1 &&\\forall v \\in V, \\\\ &\\sum_{v \\in V} x_v \\le k. \\end{aligned}$$\n*(Hinweis: Alle $\\ge$-Ungleichungen lassen sich durch Multiplikation mit $-1$ in Standardform $Ax \\le b$ überführen.)*',
      '**Polynomielle Laufzeit:** Es werden $|V|$ Variablen und $3|V| + 1$ lineare Ungleichungen mit Koeffizienten in $\\{-1, 0, 1\\}$ erzeugt $\\implies \\mathcal{O}(|V|^2)$.',
      '**Korrektheit:** Wegen $x_v \\in \\mathbb{Z}$ und $0 \\le x_v \\le 1$ gilt $x_v \\in \\{0, 1\\}$. Definiere $D := \\{v \\in V \\mid x_v = 1\\}$:\n- $x_v + \\sum_{u \\in N(v)} x_u \\ge 1 \\iff v \\in D \\lor N(v) \\cap D \\neq \\emptyset$ ($v$ wird dominiert).\n- $\\sum_{v \\in V} x_v \\le k \\iff |D| \\le k$.\nSomit entspricht jede ganzzahlige IP-Lösung eins-zu-eins einem Dominating Set der Größe $\\le k$.',
    ],
  },
  {
    id: 'npr-orig-14',
    title: 'coFEEDBACK VERTEX SET ist coNP-vollständig',
    topic: 'coNP-Vollständigkeit',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass **coFEEDBACK VERTEX SET** **coNP-vollständig** ist. Nutzen Sie für die coNP-Schwere eine Reduktion von **coVERTEX COVER** (Sie dürfen voraussetzen, dass coVERTEX COVER coNP-schwer ist).',
    problemBoxes: [
      {
        name: 'coFEEDBACK VERTEX SET (coFVS)',
        input: 'Gerichteter Graph $D = (V, A)$ und eine natürliche Zahl $k \\in \\mathbb{N}$.',
        question:
          'Ist die Eingabe ungültig oder existiert **keine** Teilmenge $F \\subseteq V$ mit $|F| \\le k$, die mindestens einen Knoten aus jedem gerichteten Kreis in $D$ enthält?',
      },
    ],
    hints: [
      '1. Zeige $\\text{coFVS} \\in \\text{coNP}$ über $\\overline{\\text{coFVS}} = \\text{FVS} \\in \\text{NP}$!',
      '2. Nutze $A \\le_p B \\implies \\overline{A} \\le_p \\overline{B}$ zusammen mit $\\text{VC} \\le_p \\text{FVS}$!',
    ],
    solutionSteps: [
      '**1. $\\text{coFVS} \\in \\text{coNP}$:** Das Komplement $\\overline{\\text{coFVS}}$ ist exakt das Problem FEEDBACK VERTEX SET (FVS). Wie bekannt liegt $\\text{FVS} \\in \\text{NP}$ (Zertifikat $F \\subseteq V$ mit $|F| \\le k$; Verifizierer testet Azyklizität von $D - F$ per DFS in $\\mathcal{O}(|V| + |A|)$). Per Definition folgt $\\text{coFVS} \\in \\text{coNP}$.',
      '**2. coNP-Schwere ($\\text{coVC} \\le_p \\text{coFVS}$):** Wir verwenden dieselbe Transformation $f$ wie bei $\\text{VC} \\le_p \\text{FVS}$: Für ungültige Eingaben gib eine feste ungültige Eingabe aus; für eine gültige Instanz $(G = (V, E), k)$ konstruiere $(D = (V, A), k)$ mit $A := \\{(u, v), (v, u) \\mid \\{u, v\\} \\in E\\}$ in Zeit $\\mathcal{O}(|V| + |E|)$.',
      '**3. Korrektheit:** Wie bei $\\text{VC} \\le_p \\text{FVS}$ gilt $(G, k) \\in \\text{VC} \\iff f(G, k) \\in \\text{FVS}$. Durch Negation beider Seiten folgt unmittelbar:\n$$(G, k) \\in \\text{coVC} \\iff (G, k) \\notin \\text{VC} \\iff f(G, k) \\notin \\text{FVS} \\iff f(G, k) \\in \\text{coFVS}.$$\nDa $\\text{coVC}$ coNP-schwer ist und $\\le_p$ transitiv ist, ist $\\text{coFVS}$ coNP-schwer und somit **coNP-vollständig**.',
    ],
  },
  {
    id: 'npr-orig-15',
    title: 'Standardreduktion (VL-14): $\\text{SAT} \\le_p \\text{3-SAT}$',
    topic: 'Karps Klassiker (Standardbeweis)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie die Vorlesungs-Standardreduktion **$\\text{SAT} \\le_p \\text{3-SAT}$** (Klauseltransformation für Klauseln beliebiger Länge $k \\ge 1$, inkl. Laufzeit und Korrektheit).',
    hints: [
      'Unterscheide $k = 1, 2, 3$ und $k \\ge 4$: Für $k \\ge 4$ spalte $(\\ell_1 \\lor \\dots \\lor \\ell_k)$ mit neuer Variable $h$ in $(\\ell_1 \\lor \\dots \\lor \\ell_{k-2} \\lor h) \\land (\\neg h \\lor \\ell_{k-1} \\lor \\ell_k)$!',
    ],
    solutionSteps: [
      '**Konstruktion:** Ersetze jede Klausel $c = (\\ell_1 \\lor \\dots \\lor \\ell_k)$ der KNF-Formel $\\varphi$ mit frischen Hilfsvariablen durch 3-Klauseln:\n- **$k = 1$:** $(\\ell_1) \\leadsto (\\ell_1 \\lor h_1 \\lor h_2) \\land (\\ell_1 \\lor h_1 \\lor \\neg h_2) \\land (\\ell_1 \\lor \\neg h_1 \\lor h_2) \\land (\\ell_1 \\lor \\neg h_1 \\lor \\neg h_2)$.\n- **$k = 2$:** $(\\ell_1 \\lor \\ell_2) \\leadsto (\\ell_1 \\lor \\ell_2 \\lor h) \\land (\\ell_1 \\lor \\ell_2 \\lor \\neg h)$.\n- **$k = 3$:** Unverändert übernehmen.\n- **$k \\ge 4$:** Spalte iterativ in $(\\ell_1 \\lor \\dots \\lor \\ell_{k-2} \\lor h) \\land (\\neg h \\lor \\ell_{k-1} \\lor \\ell_k)$, bis nur noch 3-Klauseln verbleiben ($k - 2$ Klauseln, $k - 3$ neue Variablen).',
      '**Polynomielle Laufzeit:** Jede $k$-Klausel erzeugt höchstens $\\max(4, k - 2)$ viele 3-Klauseln $\\implies$ lineare Größe und Laufzeit $\\mathcal{O}(|\\varphi|)$.',
      '**Korrektheit (am Beispiel des Spaltschritts $k \\ge 4$):**\n- **($\\Rightarrow$):** Erfüllt $\\alpha$ die Klausel $c$, ist entweder mind. ein Literal aus $\\{\\ell_1, \\dots, \\ell_{k-2}\\}$ wahr (setze $h := 0 \\implies \\neg h = 1$ erfüllt die 2. Klausel) oder mind. ein Literal aus $\\{\\ell_{k-1}, \\ell_k\\}$ wahr (setze $h := 1$ erfüllt die 1. Klausel).\n- **($\\Leftarrow$):** Erfüllt $\\alpha\'$ beide neuen Klauseln, können nicht alle $\\ell_1, \\dots, \\ell_k$ falsch sein — sonst müsste gleichzeitig $h = 1$ und $\\neg h = 1$ gelten (Widerspruch!). Die Fälle $k = 1, 2$ funktionieren analog.',
    ],
  },
  {
    id: 'npr-orig-16',
    title: 'Standardreduktion (VL-14): $\\text{3-SAT} \\le_p \\text{CLIQUE}$',
    topic: 'Karps Klassiker (Standardbeweis)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie die Vorlesungs-Standardreduktion **$\\text{3-SAT} \\le_p \\text{CLIQUE}$** (inkl. Konstruktion, polynomieller Laufzeit und beider Korrektheitsrichtungen).',
    hints: [
      'Erzeuge pro Literal in Klausel $c_i$ einen Knoten und verbinde zwei Knoten genau dann, wenn sie aus *verschiedenen* Klauseln stammen und sich *nicht widersprechen* ($\\ell \\neq \\neg \\ell\'$).',
    ],
    solutionSteps: [
      '**Konstruktion:** Zu einer 3-KNF-Formel $\\varphi = c_1 \\land \\dots \\land c_m$ ($c_i = (\\ell_{i,1} \\lor \\ell_{i,2} \\lor \\ell_{i,3})$) konstruiere $(G = (V, E), k)$:\n- **Knoten:** $V := \\{v_{i, r} \\mid 1 \\le i \\le m,\\; 1 \\le r \\le 3\\}$ ($3m$ Knoten, in $m$ Klausel-Gruppen).\n- **Kanten:** $\\{v_{i, r}, v_{j, s}\\} \\in E \\iff i \\neq j \\land \\ell_{i, r} \\neq \\neg \\ell_{j, s}$ (verschiedene Klauseln und kein Widerspruch).\n- **Cliquengröße:** $k := m$.',
      '**Polynomielle Laufzeit:** $|V| = 3m$, maximal $\\binom{3m}{2}$ Kantenprüfungen $\\implies \\mathcal{O}(m^2 \\cdot |\\varphi|)$ (polynomiell).',
      '**Korrektheit ($\\Rightarrow$):** Erfüllt $\\alpha$ die Formel $\\varphi$, wähle aus jeder Klausel $c_i$ ein wahres Literal $\\ell_{i, r_i}$. Die $m$ Knoten $U = \\{v_{1, r_1}, \\dots, v_{m, r_m}\\}$ stammen aus paarweise verschiedenen Klauseln und widersprechen sich nicht (da alle unter $\\alpha$ wahr sind) $\\implies$ jeder mit jedem verbunden ($m$-Clique!).',
      '**Korrektheit ($\\Leftarrow$):** Hat $G$ eine $m$-Clique $U$, kann $U$ wegen fehlender Kanten innerhalb derselben Klauselgruppe aus jeder der $m$ Gruppen genau $1$ Knoten $v_{i, r_i}$ enthalten. Da keine zwei Knoten in $U$ komplementäre Literale darstellen, können alle Literale $\\ell_{i, r_i}$ konsistent auf $1$ gesetzt werden (restliche Variablen beliebig) $\\implies \\varphi$ ist erfüllbar.',
    ],
  },
  {
    id: 'npr-gen-1',
    title: 'HALF-CLIQUE ist NP-vollständig (Reduktion von CLIQUE)',
    topic: 'Polynomielle Reduktion (Graphen)',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie, dass **HALF-CLIQUE** NP-vollständig ist.',
    problemBoxes: [
      {
        name: 'HALF-CLIQUE',
        input: 'Ungerichteter Graph $G = (V, E)$ mit gerader Knotenanzahl $|V| = 2m$.',
        question: 'Besitzt $G$ eine Clique der Größe mindestens $|V|/2 = m$?',
      },
    ],
    hints: [
      'Reduziere von **CLIQUE** $(G, k)$ ($n = |V|$): Für $2k > n$ füge $2k - n$ isolierte Knoten hinzu; für $2k < n$ füge $n - 2k$ universelle Knoten (mit allen verbunden) hinzu!',
    ],
    solutionSteps: [
      '**1. In NP:** Zertifikat $C \\subseteq V$ (Bitvektor der Länge $|V|$); Verifizierer prüft $|C| \\ge |V|/2$ und Paarweise-Adjazenz in $\\mathcal{O}(|V|^2)$.',
      '**2. Konstruktion ($\\text{CLIQUE} \\le_p \\text{HALF-CLIQUE}$):** Gegeben $(G = (V, E), k)$ mit $n = |V|$ (für $k \\le 1$ oder $k > n$ feste JA-/NEIN-Instanz):\n- $2k = n$: $G\' := G$.\n- $2k > n$: Füge $2k - n$ **isolierte** Knoten hinzu ($|V\'| = 2k \\implies |V\'|/2 = k$).\n- $2k < n$: Füge $d := n - 2k$ **universelle** Knoten $U$ (untereinander und mit allen Knoten aus $V$ verbunden) hinzu ($|V\'| = 2(n - k) \\implies |V\'|/2 = n - k = k + d$).\n**Laufzeit:** $\\mathcal{O}(n^2)$ (höchstens $n$ neue Knoten).',
      '**3. Korrektheit:** Im Fall $2k > n$ ($k \\ge 2$) gehören isolierte Knoten zu keiner Clique der Größe $\\ge 2$, also gibt es genau dann eine $k$-Clique in $G\'$, wenn $G$ eine $k$-Clique hat. Im Fall $2k < n$ vergrößern die $d$ universellen Knoten jede maximale Clique um exakt $d$: $G$ hat eine $k$-Clique $\\iff G\'$ hat eine $(k+d)$-Clique.',
    ],
  },
  {
    id: 'npr-gen-2',
    title: 'DOUBLE-SAT ist NP-vollständig (Reduktion von SAT)',
    topic: 'Polynomielle Reduktion (Logik)',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie, dass **DOUBLE-SAT** NP-vollständig ist.',
    problemBoxes: [
      {
        name: 'DOUBLE-SAT',
        input: 'Aussagenlogische Formel $\\varphi$ in KNF.',
        question: 'Besitzt $\\varphi$ **mindestens zwei verschiedene** erfüllende Variablenbelegungen?',
      },
    ],
    hints: [
      'Reduziere von SAT mittels neuer Variable $z$: $\\varphi\' := \\varphi \\land (z \\lor \\neg z)$!',
    ],
    solutionSteps: [
      '**1. In NP:** Zertifikat ist ein Paar $(\\alpha_1, \\alpha_2)$ mit $\\alpha_1 \\neq \\alpha_2$ (Länge $2n$); Verifizierer prüft $\\alpha_1 \\neq \\alpha_2$ und $\\varphi(\\alpha_1) = \\varphi(\\alpha_2) = 1$ in $\\mathcal{O}(|\\varphi|)$.',
      '**2. $\\text{SAT} \\le_p \\text{DOUBLE-SAT}$:** Mit neuer Variable $z$ setze $\\varphi\' := \\varphi \\land (z \\lor \\neg z)$ (lineare Laufzeit).\n- **($\\Rightarrow$):** Jede erfüllende Belegung $\\alpha$ von $\\varphi$ liefert zwei verschiedene erfüllende Belegungen von $\\varphi\'$ (mit $z = 0$ und $z = 1$).\n- **($\\Leftarrow$):** Ist $\\varphi\'$ (zweifach) erfüllbar, so erfüllt die Einschränkung jeder Lösung auf die ursprünglichen Variablen die Formel $\\varphi$.',
    ],
  },
  {
    id: 'npr-gen-3',
    title: 'KNAPSACK ist NP-vollständig (Reduktion von PARTITION)',
    topic: 'Polynomielle Reduktion (Zahlprobleme)',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Beweisen Sie, dass **KNAPSACK** NP-vollständig ist, indem Sie von **PARTITION** reduzieren.',
    problemBoxes: [
      {
        name: 'KNAPSACK',
        input: 'Gewichte $w_i \\in \\mathbb{N}$, Werte $v_i \\in \\mathbb{N}$ ($i = 1, \\dots, n$), Kapazität $W$, Mindestwert $V$.',
        question: 'Existiert $I \\subseteq \\{1, \\dots, n\\}$ mit $\\sum_{i \\in I} w_i \\le W$ und $\\sum_{i \\in I} v_i \\ge V$?',
      },
    ],
    hints: [
      'Setze $w_i = v_i = a_i$ und $W = V = S / 2$ (vergiss den Fall „$S$ ungerade“ nicht!).',
    ],
    solutionSteps: [
      '**1. In NP:** Zertifikat $z \\in \\{0, 1\\}^n$; Verifizierer summiert Gewichte und Werte und prüft $\\le W$ und $\\ge V$ in $\\mathcal{O}(n \\cdot |I|)$.',
      '**2. $\\text{PARTITION} \\le_p \\text{KNAPSACK}$:** Berechne $S := \\sum_{i=1}^n a_i$. Ist $S$ ungerade, gib eine feste NEIN-Instanz aus ($n=1, w_1=2, v_1=1, W=1, V=1$). Ist $S$ gerade, setze $w_i := v_i := a_i$ und $W := V := S/2$. Laufzeit $\\mathcal{O}(n \\cdot |I|)$.',
      '**3. Korrektheit:** $\\sum_{i \\in I} a_i \\le S/2 \\land \\sum_{i \\in I} a_i \\ge S/2 \\iff \\sum_{i \\in I} a_i = S/2 \\iff \\sum_{i \\in I} a_i = \\sum_{i \\notin I} a_i$.',
    ],
  },
];
