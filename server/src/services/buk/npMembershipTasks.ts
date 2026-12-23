import { BukProofItem, BukProofCollectionMeta } from './types';

export const NP_MEMBERSHIP_META: BukProofCollectionMeta = {
  typeId: 'buk_proof_np_membership',
  title: 'P, NP, Zertifikate & Satz von Cook-Levin',
  shortTitle: 'NP-Zertifikate & Cook-Levin',
  description:
    'Nachweis von $L \\in \\text{NP}$ mittels Zertifikat & Verifizierer (in voller Klausurtiefe), Optimieren vs. Entscheiden, Klasseninklusionen sowie Satz von Cook & Levin (Phasen A–C).',
  wikiSlug: 'buk-p-np-verifizierer',
};

export const NP_MEMBERSHIP_TASKS: BukProofItem[] = [
  {
    id: 'npm-orig-1',
    title: 'STEINERWALD liegt in NP (Zertifikat & Verifizierer)',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe eines Zertifikats und eines deterministischen Polynomialzeit-Verifizierers, dass das folgende Problem in $\\text{NP}$ liegt. Beschreiben Sie Kodierung & Länge des Zertifikats, Arbeitsweise & Laufzeit des Verifizierers sowie die Korrektheit.',
    problemBoxes: [
      {
        name: 'STEINERWALD',
        input:
          'Ungerichteter Graph $G = (V, E)$, Gewichtsfunktion $w : E \\to \\mathbb{N}_0$, Terminalknotenmengen $T = \\{T_1, \\dots, T_p\\}$ ($T_i \\subseteq V$), eine natürliche Zahl $k \\in \\mathbb{N}_0$.',
        question:
          'Gibt es einen Teilgraphen $G\' = (V\', E\')$ von $G$ mit Gesamtkantengewicht $\\le k$, der für jedes $i \\in \\{1, \\dots, p\\}$ alle Knoten $v \\in T_i$ untereinander verbindet?',
      },
    ],
    hints: [
      'Zertifikat: Kantenmenge $E\' \\subseteq E$ als Bitvektor $z \\in \\{0, 1\\}^{|E|}$ (Länge $|E| \\le |I|$).',
      'Prüfe im Verifizierer: (1) Syntax von Eingabe & Zertifikat, (2) Gesamtkantengewicht $\\le k$, (3) für jedes $T_i$ Zusammenhang per DFS/BFS in $(V, E\')$. Warum ist $p$ polynomiell in $|I|$?',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Wir wählen einen Bitvektor $z = e_1 e_2 \\dots e_{|E|} \\in \\{0, 1\\}^{|E|}$, der die Kantenmenge $E\' \\subseteq E$ kodiert ($e_j = 1 \\iff$ die $j$-te Kante von $G$ gehört zu $E\'$). Die Zertifikatslänge beträgt $|z| = |E| \\le |I|$, ist also linear (insbesondere polynomiell) in der Eingabelänge $|I|$.',
      '**Verifizierer $V$ bei Eingabe $\\langle I, z \\rangle$:**\n1. Prüfe syntaktische Gültigkeit der Eingabe $I$ (Adjazenzmatrix von $G$, binär kodierte Kantengewichte $w(e)$, Liste der $p$ Teilmengen $T_1, \\dots, T_p \\subseteq V$, binär kodiertes $k$) sowie $|z| = |E|$. Bei Fehler: verwirf.\n2. Konstruiere den Teilgraphen $G\' = (V, E\')$ durch Kopieren der Adjazenzmatrix von $G$ und Entfernen aller Kanten mit $e_j = 0$.\n3. Berechne die Gewichtssumme $W := \\sum_{e \\in E\'} w(e)$ durch Aufaddieren der binär kodierten Gewichte und prüfe $W \\le k$ (sonst verwirf).\n4. Für jedes $i \\in \\{1, \\dots, p\\}$ (falls $T_i \\neq \\emptyset$): Starte eine Tiefensuche (DFS) in $G\'$ von einem festen Knoten $s_i \\in T_i$ aus und prüfe, ob alle Knoten $v \\in T_i$ erreicht werden (sonst verwirf).\n5. Akzeptiere, falls alle Prüfungen erfolgreich waren.',
      '**Polynomielle Laufzeit:**\n- Schritt 1 & 2 laufen in $\\mathcal{O}(|I|)$ bzw. $\\mathcal{O}(|V|^2)$.\n- Schritt 3 addiert höchstens $|E|$ Zahlen der Bitlänge $\\le |I|$ in $\\mathcal{O}(|E| \\cdot |I|)$ und vergleicht mit $k$.\n- Schritt 4: Da die $p$ Mengen $T_1, \\dots, T_p$ explizit in der Eingabe aufgelistet sind, gilt $p \\le |I|$ ($p$ ist effektiv unär kodiert). Daher laufen $p$ DFS-Durchläufe in $\\mathcal{O}(p \\cdot (|V| + |E|)) = \\mathcal{O}(|I|^2)$.\nInsgesamt ist $V$ ein deterministischer Polynomialzeitalgorithmus.',
      '**Korrektheit:**\n- **($\\Rightarrow$):** Existiert ein gültiger Steinerwald $G\' = (V\', E\')$, liefert der Bitvektor $z$ zu $E\'$ ein akzeptiertes Zertifikat (Knoten außerhalb von $V\'$ sind isoliert und verändern Gewicht und Zusammenhang von $T_i$ nicht).\n- **($\\Leftarrow$):** Akzeptiert $V(\\langle I, z \\rangle)$, so ist $G\' = (V, E\')$ ein zulässiger Teilgraph mit Gesamtkantengewicht $\\le k$, der alle Knoten jedes $T_i$ verbindet.\nDamit gilt $\\text{STEINERWALD} \\in \\text{NP}$.',
    ],
    commonPitfalls: [
      'Unbedingt begründen, warum $p$ (Anzahl der Terminal-Mengen) in der Schleife polynomiell in $|I|$ ist — weil $T_1, \\dots, T_p$ explizit in der Eingabe aufgezählt sind!',
      'Nicht vergessen: Eingabe-Syntaxprüfung, Zertifikatslänge, Laufzeit jedes Schritts UND beide Korrektheitsrichtungen explizit nennen.',
    ],
  },
  {
    id: 'npm-orig-2',
    title: 'FEEDBACK VERTEX SET liegt in NP',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe eines Polynomialzeit-Verifizierers, dass **FEEDBACK VERTEX SET** in $\\text{NP}$ liegt (inkl. Zertifikatskodierung, Laufzeit und Korrektheit).',
    problemBoxes: [
      {
        name: 'FEEDBACK VERTEX SET (FVS)',
        input: 'Gerichteter Graph $G = (V, A)$ und eine natürliche Zahl $k \\in \\mathbb{N}_0$.',
        question:
          'Existiert eine Teilmenge $F \\subseteq V$ mit $|F| \\le k$, sodass $F$ mindestens einen Knoten aus jedem gerichteten Kreis in $G$ enthält?',
      },
    ],
    hints: [
      'Achtung: Nicht alle Kreise aufzählen (exponentiell viele!) — stattdessen $F$ aus $G$ löschen und per DFS / topologischer Sortierung prüfen, ob $G - F$ azyklisch ist!',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Bitvektor $z \\in \\{0, 1\\}^{|V|}$, wobei $z_i = 1 \\iff v_i \\in F$. Die Länge ist $|z| = |V| \\le |I|$ (linear in der Eingabelänge).',
      '**Verifizierer $V$ bei Eingabe $\\langle I, z \\rangle$:**\n1. Prüfe syntaktische Gültigkeit der Eingabe und ob $z \\in \\{0, 1\\}^{|V|}$ gilt.\n2. Zähle die Einsen in $z$ und prüfe $|F| \\le k$ (sonst verwerfen).\n3. Erzeuge den Restgraphen $G\' = G - F$, indem alle Knoten aus $F$ und ihre inzidenten Kanten aus der Adjazenzmatrix/Adjazenzliste gelöscht werden.\n4. Prüfe mittels Tiefensuche (DFS von jedem unbesuchten Knoten aus: keine Rückwärtskante zu einem aktuell aktiven Knoten im Rekursionsstack) bzw. topologischer Sortierung, ob $G\'$ kreisfrei (ein DAG) ist. Akzeptiere genau dann, wenn $G\'$ azyklisch ist.',
      '**Laufzeit:** Schritte 1–3 laufen in $\\mathcal{O}(|V|^2 + |A|)$, DFS / topologische Sortierung in $\\mathcal{O}(|V| + |A|)$ — insgesamt deterministisch polynomiell in $|I|$.',
      '**Korrektheit:** Eine Knotenmenge $F$ trifft genau dann jeden gerichteten Kreis in $G$, wenn der Restgraph $G - F$ keinen gerichteten Kreis mehr enthält (azyklisch ist). Somit existiert ein von $V$ akzeptiertes Zertifikat genau für JA-Instanzen $\\implies \\text{FVS} \\in \\text{NP}$.',
    ],
    commonPitfalls: [
      'Schwere Klausurfalle: Ein Verifizierer, der „alle gerichteten Kreise in $G$ durchgeht und prüft, ob $F$ jeden trifft“, läuft in **exponentieller Zeit** (ein Graph kann exponentiell viele Kreise haben)! Immer über Azyklizität von $G - F$ per DFS prüfen.',
    ],
  },
  {
    id: 'npm-orig-3',
    title: 'Entscheidung vs. Optimierung: WEIGHTED DOMINATING SET (Binäre Suche)',
    topic: 'Optimieren vs. Entscheiden',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie: Wenn es einen deterministischen Polynomialzeitalgorithmus $A_{\\text{ENT}}$ für WDS-E gibt, kann man auch das **kleinste** zulässige $k^*$ in polynomieller Zeit finden.',
    problemBoxes: [
      {
        name: 'WEIGHTED DOMINATING SET – ENTSCHEIDUNG (WDS-E)',
        input: 'Ungerichteter Graph $G = (V, E)$, Knotengewichte $w : V \\to \\mathbb{N}_0$, Zahl $k \\in \\mathbb{N}_0$.',
        question: 'Gibt es ein Dominating Set $D \\subseteq V$ mit $\\sum_{v \\in D} w(v) \\le k$?',
        note: 'Eine Teilmenge $D \\subseteq V$ heißt Dominating Set, wenn jeder Knoten $v \\in V$ entweder in $D$ liegt oder einen Nachbarn in $D$ hat.',
      },
    ],
    hints: [
      'Führe eine **binäre Suche** auf $[0, W]$ mit $W := \\sum_{v \\in V} w(v)$ durch — warum ist $\\log_2 W$ polynomiell in der Eingabegröße $|I|$?',
    ],
    solutionSteps: [
      '**Algorithmus $A_{\\text{OPT}}$:**\n1. Berechne die obere Schranke $W := \\sum_{v \\in V} w(v)$ (da $D = V$ immer ein zulässiges Dominating Set ist, gilt garantiert $0 \\le k^* \\le W$).\n2. Führe eine **binäre Suche** auf dem Intervall $[\\ell, r] := [0, W]$ durch: Setze $m := \\lfloor (\\ell + r)/2 \\rfloor$ und rufe $A_{\\text{ENT}}(G, w, m)$ auf.\n   - Antwortet $A_{\\text{ENT}}$ mit **JA**, setze $r := m$.\n   - Antwortet $A_{\\text{ENT}}$ mit **NEIN**, setze $\\ell := m + 1$.\n3. Sobald $\\ell = r$, gib $k^* := \\ell$ zurück.',
      '**Korrektheit & Polynomielle Laufzeit:**\n- Wegen der Monotonie (existiert ein DS mit Gewicht $\\le m$, so auch für alle $m\' > m$) findet die binäre Suche exakt das minimale $k^*$.\n- Die Anzahl der Aufrufe von $A_{\\text{ENT}}$ ist $\\lceil \\log_2(W + 1) \\rceil$. Da alle Gewichte binär kodiert sind, hat jedes Gewicht höchstens $|I|$ Bits, also gilt $W \\le |V| \\cdot 2^{|I|}$ und somit $\\log_2(W + 1) = \\mathcal{O}(|I|)$.\n- Polynomiell viele Aufrufe eines Polynomialzeitalgorithmus (auf Instanzen der Größe $\\mathcal{O}(|I|)$) ergeben insgesamt polynomielle Laufzeit.',
    ],
    commonPitfalls: [
      'Niemals *lineare* Suche $k = 0, 1, 2, \\dots, W$ verwenden — bei binär kodierten Gewichten wäre $W$ exponentiell in $|I|$!',
    ],
  },
  {
    id: 'npm-orig-4',
    title: 'Satz von Cook & Levin: Variablen, Arbeitsphasen A–C und Teilformeln (A & B)',
    topic: 'Satz von Cook & Levin',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Wir betrachten den Beweis des **Satzes von Cook & Levin** ($\\forall L \\in \\text{NP} : L \\le_p \\text{SAT}$) für eine NTM $M = (Q, \\Sigma, \\Gamma, B, q_0, q_{\\text{acc}}, \\delta)$ mit polynomieller Laufzeit $p(n)$ auf Eingabe $w = w_0 w_1 \\dots w_{n-1}$.\n\n1. Geben Sie die **drei Typen Boolescher Variablen** in der Gesamtformel $\\varphi$ und ihre Interpretation an.\n2. Erläutern Sie die zu kodierenden Eigenschaften in den **Arbeitsphasen A, B und C**.\n3. Geben Sie exemplarisch die **KNF-Formel** dafür an, dass der Kopf zum Zeitpunkt $t$ auf *genau einer* Position steht (Phase A).\n4. Geben Sie die **Übergangsformel** (nicht zwingend in KNF) dafür an, dass zum Zeitpunkt $t$ an der aktuellen Kopfposition $j$ ein legaler $\\delta$-Übergang stattfindet (Phase B2).',
    hints: [
      'Variablen: $Q(t, q)$, $H(t, j)$, $B(t, j, a)$. „Genau eins“ = „mindestens eins“ ($\\bigvee$) UND „höchstens eins“ ($\\bigwedge_{j < j\'} (\\neg H(t,j) \\lor \\neg H(t,j\'))$).',
      'Phase B2: Wenn zum Zeitpunkt $t - 1$ Zustand $q$, Kopf auf $j$ und Zeichen $a$ gelten, dann muss zum Zeitpunkt $t$ eine der zulässigen Nachfolge-Kombinationen $(q\', a\', d) \\in \\delta(q, a)$ gelten!',
    ],
    solutionSteps: [
      '**1. Boolesche Variablen** (für $t \\in \\{0, \\dots, p(n)\\}$, $j \\in \\{0, \\dots, p(n)-1\\}$, $q \\in Q$, $a \\in \\Gamma$):\n- $Q(t, q)$: $M$ befindet sich zum Zeitpunkt $t$ im Zustand $q$.\n- $H(t, j)$: Der Lese-/Schreibkopf steht zum Zeitpunkt $t$ auf Bandzelle $j$.\n- $B(t, j, a)$: In Bandzelle $j$ steht zum Zeitpunkt $t$ das Symbol $a$.',
      '**2. Arbeitsphasen A, B und C:**\n- **Phase A (Legale Konfigurationen):** Für jedes $t$ befindet sich $M$ in genau einem Zustand (A1), steht der Kopf auf genau einer Zelle (A2) und enthält jede Bandzelle genau ein Zeichen aus $\\Gamma$ (A3).\n- **Phase B (Legale Übergänge $t-1 \\to t$):** Alle Bandzellen ohne Kopf bleiben unverändert (B1), und an der aktuellen Kopfposition verändern sich Zustand, Bandsymbol und Kopfposition gemäß einer gültigen Transition aus $\\delta$ (B2).\n- **Phase C (Start & Akzeptanz):** Zum Zeitpunkt $t = 0$ liegt die korrekte Startkonfiguration vor ($q_0$, Kopf auf $0$, Eingabe $w_0\\dots w_{n-1}$, sonst Blanks $B$; C1), und zum Zeitpunkt $t = p(n)$ befindet sich $M$ im akzeptierenden Zustand $q_{\\text{acc}}$ (C2).',
      '**3. Beispiel-KNF (Phase A2: Kopf zum Zeitpunkt $t$ auf genau einer Position):**\n$$\\left(\\bigvee_{j=0}^{p(n)-1} H(t, j)\\right) \\;\\land\\; \\left(\\bigwedge_{0 \\le j < j\' < p(n)} \\bigl(\\neg H(t, j) \\lor \\neg H(t, j\')\\bigr)\\right)$$',
      '**4. Übergangsformel (Phase B2: korrekter $\\delta$-Übergang an Position $j$ von $t-1$ nach $t$):**\nFür alle $t \\in \\{1, \\dots, p(n)\\}$, $j \\in \\{0, \\dots, p(n)-1\\}$, $q \\in Q$, $a \\in \\Gamma$:\n$$\\bigl(Q(t-1, q) \\land H(t-1, j) \\land B(t-1, j, a)\\bigr) \\;\\implies\\; \\bigvee_{(q\', a\', d) \\in \\delta(q, a)} \\bigl(Q(t, q\') \\land B(t, j, a\') \\land H(t, j + \\Delta(d))\\bigr)$$\nmit $\\Delta(L) = -1, \\Delta(N) = 0, \\Delta(R) = +1$. Da $|\\delta(q, a)|$ eine von $n$ unabhängige Konstante ist, lässt sich jede solche Implikation in konstanter Größe per Distributivität in KNF umformen.',
    ],
    commonPitfalls: [
      'Bei „genau eine Position“ niemals das „mindestens eins“ ($\\bigvee_j$) oder das „höchstens eins“ ($\\bigwedge_{j < j\'}$) vergessen!',
      'In Phase B1 nicht vergessen, dass Bandzellen *ohne* Kopf unverändert bleiben müssen — sonst dürfte sich das Band an fremden Stellen beliebig ändern!',
    ],
  },
  {
    id: 'npm-orig-5a',
    title: 'Zeigen Sie: $P \\subseteq \\text{NP}$',
    topic: 'Grundlagen P & NP',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie die Inklusion\n\n$$P \\subseteq \\text{NP}.$$',
    hints: [
      'Entweder über NTM (jede DTM ist ein Spezialfall einer NTM) oder über Verifizierer mit leerem Zertifikat $y = \\varepsilon$.',
    ],
    solutionSteps: [
      '**Ansatz 1 (über NTM):** Sei $L \\in P$. Dann existiert eine DTM $M$, die $L$ in polynomieller Zeit $p(n)$ entscheidet. Da jede DTM ein Spezialfall einer NTM (mit eindeutig bestimmter Nachfolgekonfiguration) ist, erkennt $M$ die Sprache $L$ auch als NTM in Zeit $\\le p(n) \\implies L \\in \\text{NP}$.',
      '**Ansatz 2 (über Zertifikat & Verifizierer):** Sei $M$ ein deterministischer Polynomialzeit-Entscheider für $L$. Wähle das leere Zertifikat $y = \\varepsilon$ ($|y| = 0 \\le p(|x|)$) und den deterministischen Polynomialzeit-Verifizierer $V(\\langle x, y \\rangle)$, der $y$ ignoriert und $M(x)$ ausführt. Es gilt $x \\in L \\iff \\exists y\\;(|y| \\le 0): V(\\langle x, y \\rangle) = 1 \\implies L \\in \\text{NP}$.',
    ],
  },
  {
    id: 'npm-orig-5b',
    title: 'Transitivität der polynomiellen Reduktion ($\\le_p$)',
    topic: 'Polynomielle Reduktionen',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass das Polynomialzeit-Reduktionskonzept $\\le_p$ **transitiv** ist, d. h. aus $A \\le_p B$ und $B \\le_p C$ folgt $A \\le_p C$.',
    hints: [
      'Achte darauf zu begründen, warum $|f(x)| \\le p(|x|)$ gilt — erst daraus folgt die polynomielle Laufzeit $q(p(|x|))$ von $g(f(x))$!',
    ],
    solutionSteps: [
      'Sei $A \\le_p B$ via $f$ (berechenbar in Zeit $\\le p(|x|)$) und $B \\le_p C$ via $g$ (berechenbar in Zeit $\\le q(|y|)$) für Polynome $p, q$. Definiere $h(x) := g(f(x))$.',
      '**Korrektheit:** Für alle $x \\in \\Sigma^*$ gilt $x \\in A \\iff f(x) \\in B \\iff g(f(x)) \\in C$.',
      '**Polynomielle Laufzeit:** Da die TM für $f$ auf Eingabe $x$ maximal $p(|x|)$ Rechenschritte ausführt und pro Schritt höchstens $1$ Zeichen schreiben kann, hat das Zwischenergebnis höchstens Länge $|f(x)| \\le |x| + p(|x|)$ (polynomiell!). Die anschließende Berechnung von $g(f(x))$ dauert daher höchstens $q(|x| + p(|x|))$ Schritte. Da die Verkettung und Summe von Polynomen wieder ein Polynom ist, ist $h$ in deterministisch polynomieller Zeit berechenbar.',
    ],
    commonPitfalls: [
      'Der entscheidende Punkt für volle Punktzahl: Begründe explizit, warum die **Ausgabelänge** $|f(x)|$ durch die Laufzeit $p(|x|)$ polynomiell beschränkt ist — sonst könnte $g$ eine exponentiell lange Eingabe erhalten!',
    ],
  },
  {
    id: 'npm-orig-6',
    title: 'AT-MOST-ONE-SAT: Mitgliedschaft in coNP und coNP-Schwere',
    topic: 'NP vs. coNP',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie das folgende Entscheidungsproblem:\n\n1. Zeigen Sie, dass **AT-MOST-ONE-SAT** in **coNP** liegt.\n2. Zeigen Sie, dass es **coNP-schwer** ist (und folgern Sie: falls es in $\\text{NP}$ läge, würde $\\text{NP} = \\text{coNP}$ gelten).',
    problemBoxes: [
      {
        name: 'AT-MOST-ONE-SAT',
        input: 'Eine aussagenlogische Formel $\\varphi$ in KNF.',
        question: 'Besitzt $\\varphi$ **höchstens eine** erfüllende Variablenbelegung?',
      },
    ],
    hints: [
      '1. NEIN-Zertifikat: zwei verschiedene erfüllende Belegungen $(\\alpha_1, \\alpha_2)$.',
      '2. Reduziere $\\text{UNSAT} \\le_p \\text{AT-MOST-ONE-SAT}$ mittels neuer Variable $z$: $\\varphi := (\\psi \\lor z) \\land \\bigwedge_{i=1}^n (\\neg z \\lor x_i)$!',
    ],
    solutionSteps: [
      '**1. Mitgliedschaft in coNP:** Eine NEIN-Instanz $\\varphi \\notin \\text{AT-MOST-ONE-SAT}$ besitzt mindestens zwei verschiedene erfüllende Belegungen. Als Zertifikat für das Komplement wählen wir das Paar $(\\alpha_1, \\alpha_2) \\in \\{0, 1\\}^n \\times \\{0, 1\\}^n$ (Länge $2n \\le 2|\\varphi|$, polynomiell). Der Verifizierer prüft $\\alpha_1 \\neq \\alpha_2$ und wertet $\\varphi(\\alpha_1) = 1$ sowie $\\varphi(\\alpha_2) = 1$ in Zeit $\\mathcal{O}(|\\varphi|)$ aus.',
      '**2. coNP-Schwere ($\\text{UNSAT} \\le_p \\text{AT-MOST-ONE-SAT}$):**\nZu einer KNF-Formel $\\psi = C_1 \\land \\dots \\land C_m$ über $x_1, \\dots, x_n$ führe eine frische Variable $z$ ein und bilde die KNF-Formel:\n$$\\varphi := \\left(\\bigwedge_{j=1}^m (C_j \\lor z)\\right) \\;\\land\\; \\left(\\bigwedge_{i=1}^n (\\neg z \\lor x_i)\\right).$$\n**Laufzeit:** Linear in $|\\psi|$ (fügt $z$ zu jeder Klausel hinzu plus $n$ Zweierklauseln).\n**Korrektheit:**\n- Für $z = 1$ ist jede Klausel $(C_j \\lor z)$ wahr, und $\\bigwedge (\\neg z \\lor x_i)$ erzwingt $x_1 = \\dots = x_n = 1$ — es existiert also **genau eine** erfüllende Belegung mit $z = 1$.\n- Für $z = 0$ reduziert sich $\\varphi$ exakt auf $\\psi$.\nSomit gilt: $\\psi \\in \\text{UNSAT} \\iff \\varphi$ hat genau $1 \\le 1$ erfüllende Belegung $\\iff \\varphi \\in \\text{AT-MOST-ONE-SAT}$.\n**Folgerung:** Damit ist AT-MOST-ONE-SAT coNP-vollständig; läge es in $\\text{NP}$, würde $\\text{NP} = \\text{coNP}$ folgen.',
    ],
    commonPitfalls: [
      'Achte darauf, $\\psi \\lor z$ tatsächlich wieder als **KNF** zu schreiben, indem $z$ in *jede einzelne Klausel* $C_j$ aufgenommen wird!',
    ],
  },
  {
    id: 'npm-orig-7',
    title: 'Polynomielle Berechenbarkeit bei Binärkodierung: $n!$, Quadrierungs- & Fakultätstest',
    topic: 'Polynomielle Zeit & Eingabegröße',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Welche der folgenden Funktionen sind bei Binärkodierung von Ein- und Ausgabe in **polynomieller Zeit** berechenbar? Begründen Sie jeweils präzise in Abhängigkeit der Bitlänge $\\ell = \\Theta(\\log m)$.\n\n1. **FAKULTÄTSBERECHNUNG:** Eingabe $n$, Ausgabe $n!$.\n2. **QUADRIERUNGSTEST:** Eingabe $m$, Frage: $\\exists n \\in \\mathbb{N} : m = n^2$?\n3. **FAKULTÄTSTEST:** Eingabe $m$, Frage: $\\exists n \\in \\mathbb{N} : m = n!$?',
    hints: [
      'Eingabegröße einer Zahl $m$ im Binärsystem ist $\\ell = \\Theta(\\log m)$. Prüfe Ausgabelänge bei (1), Binärsuche bei (2) und $n \\le \\log_2 m + 1$ bei (3)!',
    ],
    solutionSteps: [
      '**1. FAKULTÄTSBERECHNUNG — NEIN:** Es gilt $n! \\ge 2^{n-1}$, also hat die Binärdarstellung von $n!$ mindestens $\\log_2(n!) \\ge n - 1 = \\Omega(2^\\ell)$ Bits (exponentiell in der Eingabelänge $\\ell = \\Theta(\\log n)$). Allein das Ausschreiben des Ergebnisses benötigt exponentielle Zeit.',
      '**2. QUADRIERUNGSTEST — JA (in P):** Führe eine binäre Suche nach $n \\in [0, m]$ durch und vergleiche jeweils $n^2$ mit $m$. Es werden höchstens $\\lceil \\log_2(m+1) \\rceil = \\mathcal{O}(\\ell)$ Iterationen benötigt; jede schriftliche Multiplikation $n \\cdot n$ dauert $\\mathcal{O}(\\ell^2) \\implies$ Gesamtlaufzeit $\\mathcal{O}(\\ell^3)$ (polynomiell).',
      '**3. FAKULTÄTSTEST — JA (in P):** Gilt $m = n!$, folgt wegen $2^{n-1} \\le n! = m$ sofort $n \\le \\log_2 m + 1 = \\mathcal{O}(\\ell)$. Setze $k := m$ und teile $k$ für $i = 1, 2, \\dots, \\lfloor \\log_2 m \\rfloor + 1$ schrittweise durch $i$: Ist $k \\bmod i \\neq 0$, verwirf; sonst setze $k := k / i$ und akzeptiere, sobald $k = 1$. Höchstens $\\mathcal{O}(\\ell)$ Divisionen à $\\mathcal{O}(\\ell^2) \\implies \\mathcal{O}(\\ell^3)$ (polynomiell).',
    ],
    commonPitfalls: [
      'Die häufigste Falle bei Zahlproblemen: Die Eingabegröße einer binär kodierten Zahl $m$ ist **$\\log_2 m$**, NICHT $m$!',
    ],
  },
  {
    id: 'npm-orig-8a',
    title: 'MAXIMUM SPANNING TREE liegt in NP',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe eines Zertifikats und eines Polynomialzeit-Verifizierers, dass **MAXIMUM SPANNING TREE** in $\\text{NP}$ liegt (inkl. Kodierung, Länge, Laufzeit und Korrektheit).',
    problemBoxes: [
      {
        name: 'MAXIMUM SPANNING TREE (MAXST)',
        input: 'Gewichteter ungerichteter Graph $G = (V, E, w)$ und eine Zahl $c \\in \\mathbb{N}$.',
        question: 'Besitzt $G$ einen Spannbaum $T = (V, E_T)$ mit Gesamtkosten $\\sum_{e \\in E_T} w(e) \\ge c$?',
      },
    ],
    hints: [
      'Ein Teilgraph $(V, E_T)$ ist genau dann ein Spannbaum, wenn $|E_T| = |V| - 1$ und er zusammenhängend ist (BFS/DFS)!',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Bitvektor $y \\in \\{0, 1\\}^{|E|}$, wobei $y_i = 1 \\iff$ die $i$-te Kante von $G$ in $E_T$ enthalten ist. Länge $|y| = |E| \\le |I|$ (linear).',
      '**Verifizierer $V$:**\n1. Prüfe syntaktische Gültigkeit von Eingabe und Zertifikat ($|y| = |E|$).\n2. Zähle die gewählten Kanten und prüfe $|E_T| = |V| - 1$ (sonst verwerfen).\n3. Prüfe mittels BFS/DFS auf $T = (V, E_T)$ von einem beliebigen Startknoten aus, ob alle $|V|$ Knoten erreichbar sind (Zusammenhang; zusammen mit $|E_T| = |V| - 1$ äquivalent zu „Spannbaum“).\n4. Berechne $W := \\sum_{e \\in E_T} w(e)$ und akzeptiere genau dann, wenn $W \\ge c$.',
      '**Laufzeit & Korrektheit:** Schritte 1–3 laufen in $\\mathcal{O}(|V| + |E|)$, Schritt 4 addiert $|V|-1$ binäre Gewichte der Länge $\\le |I|$ in $\\mathcal{O}(|V| \\cdot |I|)$ — insgesamt deterministisch polynomiell. Da ein Graph mit $|V|$ Knoten genau dann ein Baum ist, wenn er zusammenhängend ist und $|V| - 1$ Kanten hat, akzeptiert $V$ genau dann für ein Zertifikat $y$, wenn $(G, c) \\in \\text{MAXST}$.',
    ],
  },
  {
    id: 'npm-orig-8b',
    title: 'COMPOSITE (Zusammengesetzte Zahlen) liegt in NP',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe eines Zertifikats und eines Polynomialzeit-Verifizierers, dass **COMPOSITE** in $\\text{NP}$ liegt (inkl. Kodierung, Länge, Laufzeit und Korrektheit).',
    problemBoxes: [
      {
        name: 'COMPOSITE',
        input: 'Binärkodierung $w = \\text{bin}(k)$ einer natürlichen Zahl $k \\in \\mathbb{N}$.',
        question: 'Ist $k$ keine Primzahl (d. h. zusammengesetzt, $k \\ge 4$)?',
      },
    ],
    hints: [
      'Zertifikat ist ein einzelner echter Teiler $d$ mit $2 \\le d < k$ in Binärdarstellung.',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Binärkodierung $\\text{bin}(d)$ einer Zahl $d \\in \\mathbb{N}$. Da $d < k$, gilt $|\\text{bin}(d)| \\le |\\text{bin}(k)| = |w|$ (linear in der Eingabelänge).',
      '**Verifizierer $V$:**\n1. Prüfe syntaktische Gültigkeit von $w = \\text{bin}(k)$ und $y = \\text{bin}(d)$.\n2. Prüfe $2 \\le d < k$ (sonst verwerfen).\n3. Führe schriftliche Division $k$ durch $d$ aus und akzeptiere genau dann, wenn der Rest $k \\bmod d = 0$ ist.',
      '**Laufzeit & Korrektheit:** Vergleich und schriftliche Division laufen in $\\mathcal{O}(|w|^2)$ (polynomiell!). Eine Zahl $k \\ge 4$ ist genau dann zusammengesetzt, wenn sie einen echten Teiler $2 \\le d < k$ besitzt. *(Hinweis: Falls $k \\in \\{0, 1\\}$ ebenfalls als „keine Primzahl“ definiert ist, akzeptiert $V$ für $k \\in \\{0, 1\\}$ direkt.)*',
    ],
  },
  {
    id: 'npm-orig-9a',
    title: 'EXAKTE QUADRATE PACKUNG liegt in NP',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass **EXAKTE QUADRATE PACKUNG** in $\\text{NP}$ liegt (inkl. Zertifikatslänge, Verifizierer, Laufzeit und Korrektheit).',
    problemBoxes: [
      {
        name: 'EXAKTE QUADRATE PACKUNG',
        input: 'Positive ganze Zahlen $s_1, \\dots, s_n$ und $L$ (binär kodiert).',
        question:
          'Können $n$ achsenparallele Quadrate mit Seitenlängen $s_1, \\dots, s_n$ überlappungsfrei in ein großes Quadrat der Seitenlänge $L$ gepackt werden, sodass es komplett ausgefüllt ist?',
        note: 'Beispiele: $(3, 3, 4; L=8) \\to$ NEIN (Lücke); $(4, 4, 4, 4; L=5) \\to$ NEIN (zu klein); $(4, 4, 4, 4; L=8) \\to$ JA.',
      },
    ],
    hints: [
      'Kein $L \\times L$-Gitter bauen (exponentiell in $\\log L$)! Zertifikat sind die Koordinaten $(x_i, y_i) \\in \\{0, \\dots, L\\}^2$ der unteren linken Ecken; volle Abdeckung prüft man über $\\sum_{i=1}^n s_i^2 = L^2$!',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Die $n$ ganzzahligen Koordinatenpaare $(x_1, y_1), \\dots, (x_n, y_n) \\in \\{0, \\dots, L\\}^2$ der unteren linken Ecken jedes Quadrats in Binärdarstellung. Länge $\\mathcal{O}(n \\log L) \\le \\mathcal{O}(|I|^2)$ (polynomiell in $|I|$).',
      '**Verifizierer $V$:**\n1. Prüfe Syntax von Eingabe und Zertifikat (genau $n$ Paare binärer Zahlen).\n2. **Innerhalb des Rahmens:** Prüfe für jedes $i \\in \\{1, \\dots, n\\}$: $0 \\le x_i, y_i$ sowie $x_i + s_i \\le L$ und $y_i + s_i \\le L$.\n3. **Überlappungsfreiheit:** Prüfe für alle $\\binom{n}{2}$ Paare $1 \\le i < j \\le n$, ob sie disjunkt liegen:\n$$x_i + s_i \\le x_j \\;\\lor\\; x_j + s_j \\le x_i \\;\\lor\\; y_i + s_i \\le y_j \\;\\lor\\; y_j + s_j \\le y_i.$$\n4. **Vollständige Ausfüllung:** Prüfe die Flächensumme $\\sum_{i=1}^n s_i^2 = L^2$. Akzeptiere genau dann, wenn alle Bedingungen erfüllt sind.',
      '**Laufzeit & Korrektheit:** Alle $\\mathcal{O}(n^2)$ Additionen, Multiplikationen und Vergleiche auf $\\mathcal{O}(\\log L)$-Bit-Zahlen laufen in $\\mathcal{O}(n^2 \\log^2 L)$ (polynomiell!). Liegen alle $n$ Quadrate überlappungsfrei im $L \\times L$-Quadrat, ist dieses genau dann restlos gefüllt, wenn die Flächensumme exakt $L^2$ beträgt.',
    ],
    commonPitfalls: [
      'Schwere Falle: Ein $L \\times L$-Pixel-Array im Verifizierer zu füllen braucht Zeit $\\Omega(L^2) = \\Omega(2^{2\\log L})$ — **exponentiell** in der binären Eingabelänge!',
    ],
  },
  {
    id: 'npm-orig-9b',
    title: 'HITTING SET liegt in NP',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mithilfe eines Zertifikats und eines Polynomialzeit-Verifizierers, dass **HITTING SET** in $\\text{NP}$ liegt (inkl. Kodierung, Länge, Laufzeit und Korrektheit).',
    problemBoxes: [
      {
        name: 'HITTING SET (HS)',
        input: 'Endliche Grundmenge $S$, Mengensystem $\\mathcal{C} \\subseteq \\mathcal{P}(S)$ und eine Zahl $k \\in \\mathbb{N}$.',
        question: 'Gibt es $S\' \\subseteq S$ mit $|S\'| = k$ und $S\' \\cap C \\neq \\emptyset$ für alle $C \\in \\mathcal{C}$?',
      },
    ],
    hints: [
      'Zertifikat ist ein Bitvektor der Länge $|S|$ für $S\'$; prüfe $|S\'| = k$ und für jedes $C \\in \\mathcal{C}$ den nichtleeren Schnitt.',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Bitvektor $y \\in \\{0, 1\\}^{|S|}$ für $S\' \\subseteq S$ ($y_i = 1 \\iff s_i \\in S\'$). Länge $|y| = |S| \\le |I|$ (linear).',
      '**Verifizierer $V$:**\n1. Prüfe syntaktische Gültigkeit von Eingabe und Zertifikat ($|y| = |S|$).\n2. Zähle die Einsen in $y$ und prüfe $|S\'| = k$ (sonst verwerfen).\n3. Iteriere über alle Mengen $C \\in \\mathcal{C}$ und prüfe jeweils, ob es mindestens ein Element $s_i \\in C$ mit $y_i = 1$ gibt. Akzeptiere genau dann, wenn dies für alle $C \\in \\mathcal{C}$ zutrifft.',
      '**Laufzeit & Korrektheit:** Da $|\\mathcal{C}| \\le |I|$ und $|S| \\le |I|$, läuft $V$ in $\\mathcal{O}(|\\mathcal{C}| \\cdot |S|)$ (polynomiell). $V$ prüft exakt die beiden definierenden Bedingungen von HITTING SET $\\implies \\text{HS} \\in \\text{NP}$.',
    ],
  },
  {
    id: 'npm-orig-10a',
    title: 'EUCLIDEAN MINIMUM SPANNING TREE: Warum ist NP-Mitgliedschaft offen?',
    topic: 'Grenzen von NP-Zertifikaten',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Begründen Sie, warum für **EUCLIDEAN MINIMUM SPANNING TREE (EMST)** kein einfaches polynomielles Zertifikat-Verifizierer-Paar bekannt ist.',
    problemBoxes: [
      {
        name: 'EUCLIDEAN MINIMUM SPANNING TREE (EMST)',
        input: 'Punktmenge $P \\subset \\mathbb{N}^2$ in der euklidischen Ebene und eine Zahl $k \\in \\mathbb{N}$.',
        question: 'Gibt es einen Spannbaum $T$ auf $P$ mit euklidischer Gesamtlänge $\\sum_{\\{p, q\\} \\in T} \\|p - q\\|_2 \\le k$?',
      },
    ],
    hints: [
      'Was muss der Verifizierer exakt vergleichen, wenn ihm die Kantenmenge $T$ als Zertifikat gegeben wird? Eine **Summe von Quadratwurzeln** $\\sum \\sqrt{d_e} \\le k$!',
    ],
    solutionSteps: [
      '**Problem bei der exakten Verifikation:** Gibt man die Kantenmenge $T$ des Spannbaums als Zertifikat vor (Länge polynomiell, Baumeigenschaft leicht in $\\mathcal{O}(|P|^2)$ prüfbar), muss der Verifizierer exakt entscheiden, ob\n$$\\sum_{e = \\{p, q\\} \\in T} \\sqrt{(p_x - q_x)^2 + (p_y - q_y)^2} \\le k$$\ngilt.',
      '**Sum-of-Square-Roots-Problem:** Es ist bis heute ein **offenes Problem**, ob man eine Summe von $n$ Quadratwurzeln aus ganzen Zahlen in polynomieller Zeit exakt mit einer ganzen Zahl $k$ vergleichen kann:\n- Durch wiederholtes Quadrieren wächst der Grad bzw. die Bitlänge der Zwischenzahlen exponentiell auf $2^n$.\n- Endliche Fließkomma-Approximationen genügen nicht, weil die Differenz zu $k$ doppelt-exponentiell klein sein kann.\nDaher ist bisher unbekannt, ob $\\text{EMST} \\in \\text{NP}$ gilt.',
    ],
  },
  {
    id: 'npm-orig-10b',
    title: 'MATCHING BLOCKER liegt in NP (trotz Allquantor!)',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass **MATCHING BLOCKER** in $\\text{NP}$ liegt (inkl. Zertifikat, Verifizierer, Laufzeit und Korrektheit).',
    problemBoxes: [
      {
        name: 'MATCHING BLOCKER (MB)',
        input: 'Ungerichteter Graph $G = (V, E)$ und natürliche Zahlen $b, k \\in \\mathbb{N}$.',
        question:
          'Existiert eine Kantenmenge $B \\subseteq E$ mit $|B| \\le b$, sodass es in $G - B$ **kein** Matching der Größe $\\ge k$ gibt?',
      },
    ],
    hints: [
      'Achtung: Kein coNP-Problem! Das Finden eines **maximalen Matchings** in $G - B$ liegt in **P** (Edmonds Blossom-Algorithmus)!',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Die Blocker-Kantenmenge $B \\subseteq E$ als Bitvektor $z \\in \\{0, 1\\}^{|E|}$ (Länge $|E| \\le |I|$, linear).',
      '**Verifizierer $V$:**\n1. Prüfe Syntax von Eingabe und Zertifikat sowie $|B| \\le b$.\n2. Bilde den Restgraphen $G\' = (V, E \\setminus B)$.\n3. Berechne in **polynomieller Zeit** ein kardinalitätsmaximales Matching $M^*$ in $G\'$ (z. B. mit Edmonds Blossom-Algorithmus, da `MATCHING` laut Vorlesung in $P$ liegt).\n4. Akzeptiere genau dann, wenn $|M^*| < k$ gilt.',
      '**Laufzeit & Korrektheit:** Alle Schritte (inkl. Maximum-Matching-Algorithmus) laufen in deterministisch polynomieller Zeit. In $G - B$ existiert genau dann kein Matching der Größe $\\ge k$, wenn das größte Matching in $G - B$ kleiner als $k$ ist $\\implies \\text{MATCHING BLOCKER} \\in \\text{NP}$.',
    ],
    commonPitfalls: [
      'Nicht vom Allquantor („für alle Matchings“) täuschen lassen! Weil `MATCHING` in $P$ liegt, kann der Verifizierer die innere Bedingung direkt deterministisch in Polyzeit entscheiden.',
    ],
  },
  {
    id: 'npm-orig-11',
    title: 'Komplexitätsklasse $\\text{NP}[\\log n]$: Zeigen oder widerlegen Sie $\\text{NP}[\\log n] = \\text{NP}$',
    topic: 'Zertifikatslänge & Determinismus',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Wir nehmen für diese Aufgabe an, dass **$P \\neq \\text{NP}$** gilt. Analog zu $\\text{NP}$ definieren wir die Komplexitätsklasse $\\text{NP}[f(n)]$ als die Menge aller Sprachen $L$, die einen deterministischen Polynomialzeit-Verifizierer besitzen, bei dem die **Zertifikatslänge** durch $f(n)$ beschränkt ist (äquivalent: eine NTM darf in Polyzeit maximal $f(n)$ nichtdeterministische Schritte machen).\n\nZeigen oder widerlegen Sie:\n\n$$\\text{NP}[\\log n] = \\text{NP}$$',
    hints: [
      'Wie viele verschiedene Binärzertifikate der Länge $\\le \\log_2 n$ gibt es insgesamt? Nur $2^{\\log_2 n} = n$ (polynomiell viele!) — was folgt also für $\\text{NP}[\\log n]$?',
    ],
    solutionSteps: [
      '**Behauptung:** Die Aussage ist **FALSCH** (unter $P \\neq \\text{NP}$); es gilt sogar $\\text{NP}[\\log n] = P \\subsetneq \\text{NP}$!',
      '**Beweis ($\\text{NP}[\\log n] \\subseteq P$):** Sei $L \\in \\text{NP}[\\log n]$ mit deterministischem Polynomialzeit-Verifizierer $V$ (Laufzeit $\\le q(n)$) und Zertifikatslänge $|y| \\le \\log_2 n$.\nWir konstruieren einen deterministischen Entscheider $M$ für $L$ bei Eingabe $x$ der Länge $n$:\n- Probiere systematisch **alle** Binärstrings $y \\in \\{0, 1\\}^*$ mit $|y| \\le \\log_2 n$ durch und rufe jeweils $V(\\langle x, y \\rangle)$ auf.\n- Akzeptiert $V$ für mindestens ein $y$, akzeptiere; sonst verwirf.',
      '**Laufzeitanalyse & Widerspruch:** Die Gesamtanzahl aller Zertifikate der Länge $\\le \\lfloor \\log_2 n \\rfloor$ beträgt:\n$$\\sum_{i=0}^{\\lfloor \\log_2 n \\rfloor} 2^i = 2^{\\lfloor \\log_2 n \\rfloor + 1} - 1 \\le 2n.$$\nDie Gesamtlaufzeit beträgt also höchstens $2n \\cdot q(n)$ — **polynomiell** in $n$! Somit gilt $\\text{NP}[\\log n] \\subseteq P$ (und wegen $P \\subseteq \\text{NP}[\\log n]$ sogar $\\text{NP}[\\log n] = P$). Wegen der Voraussetzung $P \\neq \\text{NP}$ folgt $\\text{NP}[\\log n] \\neq \\text{NP}$.',
    ],
    commonPitfalls: [
      'Genauso gilt allgemeiner $\\text{NP}[c \\cdot \\log n] = P$ für jede Konstante $c > 0$, weil $2^{c \\log_2 n} = n^c$ noch immer polynomiell in $n$ ist!',
    ],
  },
  {
    id: 'npm-orig-12',
    title: 'Standardbeweis: $P \\subseteq \\text{NP} \\cap \\text{coNP}$ (und konkretes Beispiel)',
    topic: 'P, NP & coNP',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Geben Sie ein konkretes Problem an, das sowohl in $\\text{NP}$ als auch in $\\text{coNP}$ liegt, und **beweisen Sie** allgemein, dass **$P \\subseteq \\text{NP} \\cap \\text{coNP}$** gilt.',
    hints: [
      'Jedes Problem in $P$ (z. B. `GRAPHZUSAMMENHANG` oder `MATCHING`) hat sowohl für JA- als auch für NEIN-Instanzen einen deterministischen Polyzeit-Entscheider — leeres Zertifikat!',
    ],
    solutionSteps: [
      '**Allgemeiner Beweis ($P \\subseteq \\text{NP} \\cap \\text{coNP}$):** Sei $L \\in P$ und $M$ eine deterministische TM, die $L$ in polynomieller Zeit entscheidet.\n1. **$L \\in \\text{NP}$:** Wähle das leere Zertifikat $y = \\varepsilon$ und den Verifizierer $V(\\langle x, y \\rangle)$, der $M(x)$ ausführt $\\implies L \\in \\text{NP}$.\n2. **$L \\in \\text{coNP}$:** Vertauscht man Akzeptieren und Verwerfen von $M$, erhält man eine deterministische Polynomialzeit-TM $\\overline{M}$ für $\\overline{L}$. Also gilt $\\overline{L} \\in P \\subseteq \\text{NP}$, und per Definition folgt $L \\in \\text{coNP}$.\nSomit gilt $P \\subseteq \\text{NP} \\cap \\text{coNP}$.',
      '**Konkretes Beispiel:** `GRAPHZUSAMMENHANG` (oder `MATCHING`, `PRIMZAHL`, `LINEAR PROGRAMMING`). Da `GRAPHZUSAMMENHANG` per DFS in Zeit $\\mathcal{O}(|V| + |E|)$ entscheidbar ist, liegt es in $P$ und damit in $\\text{NP} \\cap \\text{coNP}$.',
    ],
  },
  {
    id: 'npm-orig-13',
    title: 'Standardbeweis: $\\text{NP} \\subseteq \\text{PSPACE} \\subseteq \\text{EXPTIME}$',
    topic: 'Komplexitätsklassen-Hierarchie (Standardbeweis)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie die beiden grundlegenden Inklusionen der Komplexitätstheorie:\n\n1. $\\text{NP} \\subseteq \\text{PSPACE}$\n2. $\\text{PSPACE} \\subseteq \\text{EXPTIME}$ (und folgern Sie $\\text{NP} \\subseteq \\text{EXPTIME}$).',
    hints: [
      '1. Zähle alle Zertifikate $y \\in \\{0, 1\\}^{\\le p(n)}$ nacheinander durch und **wiederverwende** den Speicherplatz!',
      '2. Wie viele verschiedene Konfigurationen hat eine $p(n)$-platzbeschränkte deterministische TM maximal?',
    ],
    solutionSteps: [
      '**1. Beweis von $\\text{NP} \\subseteq \\text{PSPACE}$:**\nSei $L \\in \\text{NP}$ mit Polynom $p$ und deterministischem Verifizierer $V$ (Laufzeit $\\le q(n)$, also auch Platzbedarf $\\le q(n)$). Wir konstruieren eine deterministische TM $M$, die bei Eingabe $x$ ($|x| = n$) nacheinander alle Binärstrings $y \\in \\{0, 1\\}^{\\le p(n)}$ generiert (z. B. lexikographisch mit einem Zähler der Länge $p(n)$) und jeweils $V(\\langle x, y \\rangle)$ simuliert — wobei der Arbeitsspeicher nach jedem Test **gelöscht und wiederverwendet** wird. Akzeptiert $V$ einmal, akzeptiere; sonst verwirf.\n- **Platzbedarf:** $\\mathcal{O}(n + p(n) + q(n))$ — **polynomiell** in $n$ $\\implies L \\in \\text{PSPACE}$.',
      '**2. Beweis von $\\text{PSPACE} \\subseteq \\text{EXPTIME}$:**\nSei $L \\in \\text{PSPACE}$, entschieden von einer deterministischen TM $M = (Q, \\Sigma, \\Gamma, B, q_0, \\bar{q}, \\delta)$, die auf Eingaben der Länge $n$ höchstens $p(n)$ Bandzellen benutzt. Die Anzahl möglicher Konfigurationen beträgt maximal:\n$$K := |Q| \\cdot |\\Gamma|^{p(n)} \\cdot p(n) = 2^{\\mathcal{O}(p(n))}.$$\nDa $M$ ein Entscheider ist (auf jeder Eingabe terminiert) und deterministisch arbeitet, darf sich keine Konfiguration wiederholen (sonst Endlosschleife!). Folglich hält $M$ nach höchstens $K = 2^{\\mathcal{O}(p(n))}$ Schritten $\\implies L \\in \\text{EXPTIME}$.',
    ],
    commonPitfalls: [
      'Bei $\\text{NP} \\subseteq \\text{PSPACE}$ unbedingt betonen, dass der Speicherplatz zwischen den einzelnen Zertifikatstests **wiederverwendet** wird — Zeit wird exponentiell verbraucht, Platz aber nur polynomiell!',
    ],
  },
  {
    id: 'npm-gen-1',
    title: 'SUCHEN vs. ENTSCHEIDEN: Aus einem SAT-Entscheider eine Belegung konstruieren',
    topic: 'Selbstreduzierbarkeit',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Angenommen, es gibt einen deterministischen Polynomialzeitalgorithmus $A_{\\text{SAT}}$, der entscheidet, ob eine KNF-Formel $\\varphi$ erfüllbar ist.\n\nZeigen Sie, wie man mithilfe von $A_{\\text{SAT}}$ in **polynomieller Zeit** eine konkrete erfüllende Variablenbelegung $\\alpha : \\{x_1, \\dots, x_n\\} \\to \\{0, 1\\}$ berechnen kann (falls $\\varphi$ erfüllbar ist).',
    hints: [
      'Fixiere die Variablen $x_1, \\dots, x_n$ der Reihe nach auf `1` und teste jeweils per $A_{\\text{SAT}}$, ob die Restformel erfüllbar bleibt.',
    ],
    solutionSteps: [
      '**Algorithmus:**\n1. Rufe $A_{\\text{SAT}}(\\varphi)$ auf. Bei NEIN gib „unerfüllbar“ aus.\n2. Setze $\\varphi_0 := \\varphi$. Für $i = 1, \\dots, n$:\n   - Bilde $\\varphi\' := \\varphi_{i-1}[x_i := 1]$ (alle Klauseln mit $x_i$ streichen, Literal $\\neg x_i$ aus den übrigen Klauseln streichen).\n   - Rufe $A_{\\text{SAT}}(\\varphi\')$ auf.\n   - Bei JA setze $\\alpha(x_i) := 1$ und $\\varphi_i := \\varphi\'$; bei NEIN setze $\\alpha(x_i) := 0$ und $\\varphi_i := \\varphi_{i-1}[x_i := 0]$.\n3. Gib $\\alpha$ aus.',
      '**Korrektheit & Laufzeit:** Per Induktion bleibt $\\varphi_i$ nach jedem Schritt erfüllbar (wenn $\\varphi_{i-1}$ erfüllbar ist, aber $\\varphi_{i-1}[x_i := 1]$ nicht, muss jede erfüllende Belegung $x_i = 0$ setzen). Nach $n$ Schritten erfüllt $\\alpha$ alle Klauseln. Insgesamt $n + 1$ Aufrufe von $A_{\\text{SAT}}$ auf Formeln der Länge $\\le |\\varphi|$ plus $\\mathcal{O}(n \\cdot |\\varphi|)$ für Einsetzen $\\implies$ polynomielle Laufzeit.',
    ],
  },
  {
    id: 'npm-gen-2a',
    title: 'COLORING liegt in NP',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie über ein polynomielles Zertifikat und einen deterministischen Polynomialzeit-Verifizierer, dass **COLORING** in $\\text{NP}$ liegt.',
    problemBoxes: [
      {
        name: 'COLORING',
        input: 'Ungerichteter Graph $G = (V, E)$ und eine natürliche Zahl $k \\in \\mathbb{N}$.',
        question: 'Gibt es eine Knotenfärbung $f : V \\to \\{1, \\dots, k\\}$ mit $f(u) \\neq f(v)$ für alle $\\{u, v\\} \\in E$?',
      },
    ],
    hints: [
      'Mehr als $|V|$ Farben werden nie gebraucht $\\implies$ Farbcodes aus $\\{1, \\dots, \\min(k, |V|)\\}$ benötigen nur $\\mathcal{O}(|V| \\log |V|)$ Bits.',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Vektor $z = (c_1, \\dots, c_{|V|})$ mit $c_i \\in \\{1, \\dots, \\min(k, |V|)\\}$ in Binärdarstellung. Da nie mehr als $|V|$ verschiedene Farben benötigt werden, gilt $|z| = \\mathcal{O}(|V| \\log |V|)$ (polynomiell in $|I|$, selbst wenn $k \\gg |V|$ binär kodiert ist!).',
      '**Verifizierer $V$:**\n1. Prüfe Syntax von Eingabe und Zertifikat.\n2. Prüfe für jeden Knoten $v_i \\in V$: $1 \\le c_i \\le k$.\n3. Prüfe für jede Kante $\\{u, v\\} \\in E$: $c_u \\neq c_v$. Akzeptiere genau dann, wenn alle Prüfungen gelingen.',
      '**Laufzeit & Korrektheit:** Laufzeit $\\mathcal{O}((|V| + |E|) \\log |V|)$ (polynomiell). $V$ akzeptiert ein Zertifikat genau dann, wenn eine gültige $k$-Färbung existiert $\\implies \\text{COLORING} \\in \\text{NP}$.',
    ],
  },
  {
    id: 'npm-gen-2b',
    title: 'SUBSET-SUM liegt in NP',
    topic: 'Zertifikat & Verifizierer',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Zeigen Sie über Zertifikat und Verifizierer, dass **SUBSET-SUM** in $\\text{NP}$ liegt.',
    problemBoxes: [
      {
        name: 'SUBSET-SUM',
        input: 'Positive ganze Zahlen $a_1, \\dots, a_n$ und ein Zielwert $b \\in \\mathbb{N}$ (binär kodiert).',
        question: 'Gibt es $I \\subseteq \\{1, \\dots, n\\}$ mit $\\sum_{i \\in I} a_i = b$?',
      },
    ],
    hints: [
      'Zertifikat $z \\in \\{0, 1\\}^n$; Addition von $\\le n$ binären Zahlen der Bitlänge $\\le |I|$ dauert $\\mathcal{O}(n \\cdot |I|)$.',
    ],
    solutionSteps: [
      '**Zertifikat (Kodierung & Länge):** Bitvektor $z \\in \\{0, 1\\}^n$ für die Indexmenge $I$ ($z_i = 1 \\iff i \\in I$). Länge $|z| = n \\le |I|$ (linear).',
      '**Verifizierer $V$:** Prüfe Syntax von Eingabe und Zertifikat ($|z| = n$), summiere $S := \\sum_{i : z_i = 1} a_i$ mittels schriftlicher Binäraddition und akzeptiere genau dann, wenn $S = b$ gilt.',
      '**Laufzeit & Korrektheit:** Höchstens $n$ Additionen von Zahlen der Bitlänge $\\le |I|$ laufen in $\\mathcal{O}(n \\cdot |I|)$ (polynomiell). $V$ prüft exakt $\\sum_{i \\in I} a_i = b \\implies \\text{SUBSET-SUM} \\in \\text{NP}$.',
    ],
  },
];
