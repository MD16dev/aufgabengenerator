import { BukProofItem, BukProofCollectionMeta } from './types';

export const LOOP_WHILE_META: BukProofCollectionMeta = {
  typeId: 'buk_proof_loop_while',
  title: 'LOOP, WHILE, Ackermann & Turing-Mächtigkeit',
  shortTitle: 'LOOP, WHILE & Ackermann',
  description:
    'Wachstumslemma $F_P(n) < A(m_P, n)$, LOOP-Berechenbarkeit, $k$-WHILE / LOOP-A Turing-Mächtigkeit sowie Busy-Beaver-Varianten (Tireless Turtle, Lazy Lizard).',
  wikiSlug: 'buk-loop-while-ackermann',
};

export const LOOP_WHILE_TASKS: BukProofItem[] = [
  {
    id: 'lw-orig-1',
    title: '$k$-WHILE-Programme & Turing-Mächtigkeit',
    topic: 'Turing-Mächtigkeit',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Sei $k\\text{-WHILE}$ die Programmiersprache, die wie $\\text{WHILE}$ definiert ist, dabei aber maximal $k \\in \\mathbb{N}_0$ viele $\\text{WHILE}$-Schleifen benutzt. Zeigen Sie:\n\n1. Es gibt eine Konstante $k_1$, sodass $k_1\\text{-WHILE}$ **nicht Turing-mächtig** ist.\n2. Es gibt eine Konstante $k_2$, sodass $k_2\\text{-WHILE}$ **Turing-mächtig** ist.',
    hints: [
      'Für Teil 1: Was ist $0\\text{-WHILE}$?',
      'Für Teil 2: Wie viele WHILE-Schleifen benötigt die Simulation einer beliebigen TM (bzw. einer festen universellen TM $U\'$)?',
    ],
    solutionSteps: [
      '**Teil 1 ($k_1 = 0$):** Ein $0\\text{-WHILE}$-Programm enthält keine $\\text{WHILE}$-Schleifen und ist daher äquivalent zu $\\text{LOOP}$. Da $\\text{LOOP}$ laut Vorlesung nicht Turing-mächtig ist, ist $0\\text{-WHILE}$ nicht Turing-mächtig.',
      '**Teil 2 ($k_2 = 1$):** Bei der Simulation einer TM durch ein $\\text{WHILE}$-Programm aus der Vorlesung werden Initialisierung und alle einzelnen Schrittberechnungen (inkl. `IF`) rein durch $\\text{LOOP}$-Schleifen realisiert; es genügt **eine einzige äußere** $\\text{WHILE}$-Schleife ($k_2 = 1$). Alternativ genügt die Simulation der festen universellen 1-Band-TM $U\'$, die ebenfalls nur konstant viele $\\text{WHILE}$-Schleifen braucht.',
    ],
  },
  {
    id: 'lw-orig-2',
    title: 'Wachstumslemma: $m_P$ für LOOP-Programm mit `+ 2` und zwei inneren Schleifen',
    topic: 'Ackermann & Wachstumslemma',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Benutzen Sie die Abschätzungen aus dem Induktionsbeweis der Vorlesung (VL-10), um für das folgende $\\text{LOOP}$-Programm $P$ eine möglichst kleine natürliche Zahl $m_P$ zu bestimmen, sodass $F_P(n) < A(m_P, n)$ für alle $n \\in \\mathbb{N}$ gilt:',
    codeBlock:
      '1:  x0 := x0 + 2;\n2:  x1 := x0 + 1;\n3:  x2 := x1 + 1;\n4:  LOOP x2 DO\n5:      LOOP x0 DO\n6:          x1 := x1 + 1\n7:      ENDLOOP\n8:      LOOP x1 DO\n9:          x0 := x0 + 1\n10:     ENDLOOP\n11: ENDLOOP',
    hints: [
      'VL-10-Regeln: Basiszuweisung ($c \\in \\{0, 1\\}$) $\\implies 2$; Sequenz $\\implies \\max + 1$; `LOOP` $\\implies +1$.',
      'Falle in Zeile 1: `x0 := x0 + 2` zerfällt in zwei Basiszuweisungen ($m = 3$)!',
    ],
    solutionSteps: [
      '**Verwendete VL-10-Induktionsregeln:**\n- Basiszuweisung ($x_i := x_j + c$ mit $c \\in \\{0, 1\\}$): $m = 2$.\n- Sequenz $P_1; P_2$ mit $m_1, m_2$: $m = \\max(m_1, m_2) + 1$.\n- Schleife `LOOP x_i DO Q ENDLOOP` mit $m_Q$: $m = m_Q + 1$.',
      '**Block 1 (Zeilen 1–3):**\n- **Falle Zeile 1:** `x0 := x0 + 2` ist keine Basiszuweisung und wird als zwei Basiszuweisungen `x0 := x0 + 1; x0 := x0 + 1` behandelt $\\implies m_1 = \\max(2, 2) + 1 = 3$.\n- Zeilen 2 und 3 sind jeweils Basiszuweisungen ($m = 2$), als Sequenz zusammen $m_{2\\text{–}3} = \\max(2, 2) + 1 = 3$.\n- Kombiniert (balanciert geklammert): $m_{1\\text{–}3} = \\max(3, 3) + 1 = 4$.',
      '**Block 2 (Zeilen 4–11):**\n- Innere Schleife 1 (Zeilen 5–7): Rumpf $m = 2 \\implies$ Schleife $m = 2 + 1 = 3$.\n- Innere Schleife 2 (Zeilen 8–10): Rumpf $m = 2 \\implies$ Schleife $m = 2 + 1 = 3$.\n- Sequenz beider innerer Schleifen (Zeilen 5–10): $\\max(3, 3) + 1 = 4$.\n- Äußere Schleife `LOOP x2` (Zeilen 4–11): $m_{4\\text{–}11} = 4 + 1 = 5$.',
      '**Gesamtprogramm:** $m_P = \\max(m_{1\\text{–}3}, m_{4\\text{–}11}) + 1 = \\max(4, 5) + 1 = 6$, also $F_P(n) < A(6, n)$ für alle $n \\in \\mathbb{N}$.',
    ],
    commonPitfalls: [
      'Die häufigste Klausurfalle ist `x0 := x0 + 2` in Zeile 1: Da Basiszuweisungen nur $c \\in \\{0, 1\\}$ erlauben, zählt Zeile 1 als **zwei** Basiszuweisungen ($m = 3$)!',
      'Sequenzen immer **balanciert** klammern (z. B. `(1); (2; 3)` ergibt $4$, während lineares `((1; 2); 3)` unnötig $5$ ergäbe)!',
    ],
  },
  {
    id: 'lw-orig-3',
    title: 'Wachstumslemma: $m_P$ für sequenzielles LOOP-Programm mit Doppelschleife',
    topic: 'Ackermann & Wachstumslemma',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Benutzen Sie die Abschätzungen aus dem Induktionsbeweis der Vorlesung (VL-10), um eine möglichst kleine natürliche Zahl $m_P$ zu bestimmen, sodass $F_P(n) < A(m_P, n)$ für alle $n \\in \\mathbb{N}$ gilt:',
    codeBlock:
      '1:  x1 := x1 + 1;\n2:  x2 := x1 + 1;\n3:  LOOP x2 DO\n4:      x0 := x0 + 1;\n5:  ENDLOOP\n6:  x3 := x1 + 1;\n7:  x4 := x2 + 1;\n8:  LOOP x3 DO\n9:      LOOP x4 DO\n10:         x0 := x0 + 1;\n11:     ENDLOOP\n12: ENDLOOP',
    hints: [
      'Bestimme die $m$-Werte der 4 Hauptblöcke (Zeilen 1–2, 3–5, 6–7, 8–12) und klammere sie optimal.',
    ],
    solutionSteps: [
      '**Teilblöcke (VL-10-Regeln: Basis $= 2$, Sequenz $= \\max + 1$, LOOP $= +1$):**\n- $B_1$ (Zeilen 1–2): zwei Basiszuweisungen $\\implies \\max(2, 2) + 1 = 3$.\n- $B_2$ (Zeilen 3–5): Basiszuweisung ($2$) in 1 `LOOP`-Schleife $\\implies 2 + 1 = 3$.\n- $B_3$ (Zeilen 6–7): zwei Basiszuweisungen $\\implies \\max(2, 2) + 1 = 3$.\n- $B_4$ (Zeilen 8–12): Basiszuweisung ($2$) in 2 geschachtelten `LOOP`-Schleifen $\\implies 2 + 1 + 1 = 4$.',
      '**Optimale Klammerung der Sequenz $B_1; B_2; B_3; B_4$:**\n- $(B_1; B_2) \\implies \\max(3, 3) + 1 = 4$.\n- $(B_3; B_4) \\implies \\max(3, 4) + 1 = 5$.\n- Gesamt: $((B_1; B_2); (B_3; B_4)) \\implies m_P = \\max(4, 5) + 1 = 6$, also $F_P(n) < A(6, n)$.',
    ],
    commonPitfalls: [
      'Achte auf optimale Klammerung: Würde man $(B_1; (B_2; (B_3; B_4)))$ linear klammern, erhielte man $7$ statt des minimalen $m_P = 6$!',
    ],
  },
  {
    id: 'lw-orig-4',
    title: 'Sind LOOP-A-Programme (mit Ackermann-Befehl) Turing-mächtig?',
    topic: 'Turing-Mächtigkeit',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Wir betrachten $\\text{LOOP-A}$-Programme, die wie reguläre $\\text{LOOP}$-Programme definiert sind, jedoch zusätzlich Zuweisungen der Form $x_i := A(x_j, x_k)$ verwenden dürfen ($A$ = Ackermann-Funktion).\n\nZeigen oder widerlegen Sie: *$\\text{LOOP-A}$-Programme sind Turing-mächtig.*',
    hints: [
      'Terminiert jedes $\\text{LOOP-A}$-Programm auf jeder Eingabe? Was folgt für echt partielle berechenbare Funktionen?',
    ],
    solutionSteps: [
      '**Behauptung:** $\\text{LOOP-A}$-Programme sind **nicht Turing-mächtig**.',
      '**Beweis:** Da $A$ total ist und die $\\text{LOOP}$-Schleife unverändert bleibt, terminiert jedes $\\text{LOOP-A}$-Programm auf jeder Eingabe und berechnet nur **totale** Funktionen. Ein Turing-mächtiges Modell muss jedoch auch nicht-totale partielle berechenbare Funktionen berechnen können. (Zudem wäre das Halteproblem für $\\text{LOOP-A}$ trivialerweise entscheidbar.)',
    ],
  },
  {
    id: 'lw-orig-5',
    title: 'Tireless Turtle ($TT$): Berechenbarkeit einer Busy-Beaver-Variante',
    topic: 'Busy Beaver / Unberechenbare Funktionen',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Für $k \\in \\mathbb{N}$ gibt **Tireless Turtle** $TT(k)$ an, wie viele Zeichen ungleich $B$ eine TM mit $k$ Zuständen (über $\\Sigma = \\{0, 1\\}, \\Gamma = \\{0, 1, B\\}$) maximal bei Eingabe $\\varepsilon$ schreiben kann, ohne in eine Endlosschleife zu gehen (jede Schreiboperation eines Zeichens aus $\\Sigma$ zählt).\n\nZeigen oder widerlegen Sie: *Die Funktion $TT$ ist berechenbar.*',
    hints: [
      'Modifiziere eine beliebige TM $M$ mit $k$ Zuständen zu $M\'$ mit $c \\cdot k$ Zuständen, die in **jedem** Rechenschritt mindestens ein Zeichen aus $\\Sigma$ schreibt — dann liefert $TT(c \\cdot k)$ eine Zeitschranke für $H_\\varepsilon$!',
    ],
    solutionSteps: [
      '**Behauptung:** $TT$ ist **nicht berechenbar**.',
      '**Beweis (Widerspruch über $H_\\varepsilon$):** Angenommen, $TT$ ist berechenbar. Für eine gegebene TM $M$ mit $k$ Zuständen konstruieren wir eine TM $M\'$ über $\\Gamma = \\{0, 1, B\\}$ mit $k\' = f(k)$ Zuständen, die $M$ auf $\\varepsilon$ simuliert und in jedem simulierten Schritt mindestens eine Schreiboperation aus $\\Sigma$ ausführt (z. B. durch binäre Kodierung des Bandalphabets oder Schreiben eines Hilfszeichens).',
      'Berechne $T := TT(k\')$. Hält $M$ auf $\\varepsilon$, so hält $M\'$ nach spätestens $T$ simulierten Schritten. Simuliere $M$ auf $\\varepsilon$ für genau $T$ Schritte: Hält $M$ bis dahin, akzeptiere; sonst verwirf. Dies würde $H_\\varepsilon$ entscheiden — Widerspruch!',
    ],
  },
  {
    id: 'lw-orig-6',
    title: 'Lazy Lizard ($LL$): Maximale Zahl eines LOOP-Programms mit $k$ Befehlen',
    topic: 'LOOP-Programme & Berechenbarkeit',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Für $k \\in \\mathbb{N}$ gibt **Lazy Lizard** $LL(k)$ an, welches die größte Zahl ist, die ein $\\text{LOOP}$-Programm mit höchstens $k$ Befehlen (nur $x_i := x_j + c$ mit $c \\in \\{0, 1\\}$ und `LOOP`) in einer Variable abspeichern kann, wenn alle Variablen mit $0$ starten.\n\nZeigen oder widerlegen Sie: *Die Funktion $LL$ ist berechenbar.*',
    hints: [
      'Achtung Fangfrage! Wie viele $\\text{LOOP}$-Programme mit höchstens $k$ Befehlen gibt es, und terminieren sie alle garantiert?',
    ],
    solutionSteps: [
      '**Behauptung:** $LL$ ist **berechenbar**!',
      '**Beweis:** Ein $\\text{LOOP}$-Programm mit $k$ Befehlen benutzt höchstens $2k$ verschiedene Variablen. Bis auf Umbenennung existieren für festes $k$ nur **endlich viele** solcher $\\text{LOOP}$-Programme, die algorithmisch aufgezählt werden können.',
      'Da **jedes** $\\text{LOOP}$-Programm garantiert terminiert, simuliert eine TM einfach alle diese endlich vielen Programme auf Eingabe $0$ zu Ende und gibt das Maximum aller erreichten Variablenwerte aus. Also ist $LL$ Turing-berechenbar (wenn auch nicht $\\text{LOOP}$-berechenbar!).',
    ],
  },
  {
    id: 'lw-orig-7',
    title: 'Alle Probleme in EXPTIME sind LOOP-berechenbar',
    topic: 'EXPTIME vs. LOOP',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie: **Alle Probleme aus der Klasse $\\text{EXPTIME}$ sind $\\text{LOOP}$-berechenbar.**',
    hints: [
      'Ersetze in der TM-Simulation die äußere `WHILE`-Schleife durch eine `LOOP x_steps`-Schleife mit $x_{\\text{steps}} := 2^{p(|w|)}$!',
    ],
    solutionSteps: [
      'Sei $L \\in \\text{EXPTIME}$, entschieden durch eine DTM $M$ in Zeit $\\le 2^{p(|w|)}$ für ein Polynom $p$.',
      'Da Addition, Multiplikation und Potenzierung $\\text{LOOP}$-berechenbar sind, lässt sich die Zeitschranke $x_{\\text{steps}} := 2^{p(|w|)}$ durch ein $\\text{LOOP}$-Programm berechnen.',
      'In der Standard-TM-Simulation aus VL-09 ist ein einzelner TM-Schritt rein als $\\text{LOOP}$-Programm realisierbar. Ersetzt man die äußere `WHILE`-Schleife durch `LOOP x_steps DO <1 TM-Schritt> ENDLOOP`, erreicht das Programm garantiert den korrekten Endzustand von $M$. Also ist $L$ $\\text{LOOP}$-berechenbar.',
    ],
  },
  {
    id: 'lw-orig-8',
    title: 'Funktionale Äquivalenz von LOOP-Programmen ist unentscheidbar',
    topic: 'Unterprogrammtechnik für LOOP',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Sei $f : \\mathbb{N} \\to \\mathbb{N}$ eine feste $\\text{LOOP}$-berechenbare Funktion. Zeigen Sie mithilfe der **Unterprogrammtechnik**, dass die Sprache\n\n$$L_f = \\{\\langle P \\rangle \\mid P \\text{ ist ein LOOP-Programm und } \\forall n \\in \\mathbb{N} : P(n) = f(n)\\}$$\n\nunentscheidbar ist.',
    hints: [
      'Reduziere von $\\overline{H_\\varepsilon}$: Baue ein $\\text{LOOP}$-Programm $P_M$, das bei Eingabe $n$ die TM $M$ auf $\\varepsilon$ für genau $n$ Schritte simuliert (mit `LOOP n`!) und $f(n) + 1$ ausgibt, falls $M$ gehalten hat, sonst $f(n)$.',
    ],
    solutionSteps: [
      '**Annahme:** $M_f$ entscheidet $L_f$. Wir bauen eine TM $M_{\\overline{H_\\varepsilon}}$ für $\\overline{H_\\varepsilon}$:\n1. Ungültige Gödelnummern sofort akzeptieren (liegen in $\\overline{H_\\varepsilon}$).\n2. Für $\\langle M \\rangle$ konstruiere ein $\\text{LOOP}$-Programm $P_M$, das bei Eingabe $n$ mithilfe von `LOOP n` die TM $M$ auf $\\varepsilon$ für genau $n$ Schritte simuliert, $f(n)$ berechnet und bei Halt von $M$ den Wert $f(n) + 1$, andernfalls $f(n)$ ausgibt.\n3. Rufe $M_f(\\langle P_M \\rangle)$ auf und übernimm das Ergebnis.',
      '**Korrektheit:** Hält $M$ nie auf $\\varepsilon$, gilt $P_M(n) = f(n)$ für alle $n$ ($\\langle P_M \\rangle \\in L_f$). Hält $M$ nach $t$ Schritten, gilt $P_M(t) = f(t) + 1 \\neq f(t)$ ($\\langle P_M \\rangle \\notin L_f$). Widerspruch!',
    ],
  },
  {
    id: 'lw-orig-9',
    title: 'WHILE-Programme mit Schachtelungstiefe 1 sind nicht Turing-mächtig',
    topic: 'Turing-Mächtigkeit',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Die **Schachtelungstiefe** eines $\\text{WHILE}$-Programms ist die maximale Anzahl ineinander geschachtelter Schleifen (`LOOP` und `WHILE`). Zeigen oder widerlegen Sie:\n\n*$\\text{WHILE}$-Programme mit Schachtelungstiefe $1$ (keine geschachtelten Schleifen) sind Turing-mächtig.*',
    hints: [
      'In Hoefers WHILE-Grundsyntax ($x_i := x_j + c$, $c \\in \\{0, 1\\}$) gibt es kein natives Dekrementieren! Daher können Variablen in einer Tiefe-1-WHILE-Schleife nur durch Kopieren einer bereits auf $0$ stehenden Variable auf $0$ gesetzt werden $\\implies$ höchstens $2^k$ Null/Nicht-Null-Muster!',
    ],
    solutionSteps: [
      '**Behauptung:** Tiefe-1-$\\text{WHILE}$-Programme sind **nicht Turing-mächtig**.',
      '**Beweis:** Da die Vorgängerfunktion bereits eine `LOOP`-Schleife benötigt, kann in einer ungeschachtelten `WHILE`-Schleife keine positive Variable verkleinert werden — sie wird nur $0$, wenn ihr eine Variable mit Wert $0$ kopiert wird.',
      'Bei $k$ Variablen gibt es nur $2^k$ mögliche Null/Nicht-Null-Belegungen. Simuliert man jede `WHILE`-Schleife für maximal $2^k$ Iterationen, wiederholt sich das Null/Nicht-Null-Muster, falls sie nicht vorher terminiert — dann läuft sie endlos. Damit ist das Halteproblem für Tiefe-1-WHILE **entscheidbar**, ein Widerspruch zur Turing-Mächtigkeit.',
    ],
  },
  {
    id: 'lw-orig-10',
    title: 'LOOP-Makros: Vorgänger, Subtraktion, Minimum & IF-Verzweigung',
    topic: 'LOOP-Programmierung',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass folgende Befehle durch $\\text{LOOP}$-Programme simuliert werden können:\n\n1. $x_i := x_j \\mathbin{\\dot{-}} 1$ (modifizierter Vorgänger)\n2. $x_i := x_j \\mathbin{\\dot{-}} x_k$ (modifizierte Subtraktion)\n3. $x_i := \\min\\{x_j, x_k\\}$\n4. `IF x_i = c THEN P1 ELSE P2 ENDIF` (für Konstante $c \\in \\mathbb{N}$)',
    hints: [
      'Nutze $\\min\\{a, b\\} = a \\mathbin{\\dot{-}} (a \\mathbin{\\dot{-}} b)$ und $d := (x_i \\mathbin{\\dot{-}} c) + (c \\mathbin{\\dot{-}} x_i)$ für den Gleichheitstest `d = 0`!',
    ],
    solutionSteps: [
      '**1. Modifizierter Vorgänger ($x_i := x_j \\mathbin{\\dot{-}} 1$):**\n```\n1: x_i := 0;\n2: h := 0;\n3: LOOP x_j DO\n4:     x_i := h;\n5:     h := h + 1;\n6: ENDLOOP\n```\nBei $x_j = 0$ bleibt $x_i = 0$; bei $x_j > 0$ hinkt $x_i$ genau $1$ hinter $h$ her und hat am Ende Wert $x_j - 1$.',
      '**2. Modifizierte Subtraktion ($x_i := x_j \\mathbin{\\dot{-}} x_k$):**\n```\n1: x_i := x_j;\n2: LOOP x_k DO\n3:     x_i := x_i .- 1;\n4: ENDLOOP\n```',
      '**3. Minimum ($x_i := \\min\\{x_j, x_k\\}$):**\nNutze $x_j \\mathbin{\\dot{-}} x_k = 0 \\iff x_j \\le x_k$ (oder direkt $x_j \\mathbin{\\dot{-}} (x_j \\mathbin{\\dot{-}} x_k)$):\n```\n1: h := x_j .- x_k;\n2: x_i := x_j .- h;\n```',
      '**4. Verzweigung (`IF x_i = c THEN P1 ELSE P2 ENDIF`):**\nBerechne $d := (x_i \\mathbin{\\dot{-}} c) + (c \\mathbin{\\dot{-}} x_i)$; es gilt $d = 0 \\iff x_i = c$:\n```\n1: x_c := c;\n2: y := x_i .- x_c;\n3: z := x_c .- x_i;\n4: d := y + z;\n5: eq := 1;\n6: neq := 0;\n7: LOOP d DO\n8:     eq := 0;\n9:     neq := 1;\n10: ENDLOOP\n11: LOOP eq DO P1 ENDLOOP\n12: LOOP neq DO P2 ENDLOOP\n```',
    ],
    commonPitfalls: [
      'Bei `IF x_i = c` genügt *nicht* nur `x_i .- c = 0`, weil das auch für $x_i < c$ null wird! Erst $(x_i \\mathbin{\\dot{-}} c) + (c \\mathbin{\\dot{-}} x_i)$ testet echte Gleichheit.',
    ],
  },
  {
    id: 'lw-orig-11',
    title: 'LOOP-Simulation von Ganzzahldivision (DIV) & Modulo (MOD)',
    topic: 'LOOP-Programmierung',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass folgende arithmetische Befehle durch $\\text{LOOP}$-Programme simuliert werden können (Makros wie $+$, $\\mathbin{\\dot{-}}$, $\\cdot$, `IF` dürfen verwendet werden):\n\n1. $x_i := x_j \\;\\text{DIV}\\; x_k$ (ganzzahlige Division $\\lfloor x_j / x_k \\rfloor$, gegeben $x_k > 0$)\n2. $x_i := x_j \\;\\text{MOD}\\; x_k$ (Divisionsrest für $x_k > 0$)',
    hints: [
      'Für `DIV`: Nutze `d := (x_j + 1) - x_k` und zähle in `LOOP x_j` mit, solange `d > 0` bleibt!',
    ],
    solutionSteps: [
      '**1. Ganzzahldivision ($x_i := x_j \\;\\text{DIV}\\; x_k$, gegeben $x_k > 0$):**\nIdee: Zähle mit, wie oft $x_k$ von $x_j$ abgezogen werden kann, solange noch mindestens $x_k$ übrig ist (wir starten mit $d := x_j + 1$, damit $d \\mathbin{\\dot{-}} x_k > 0 \\iff$ noch mindestens $x_k$ vorhanden):\n```\n1: x_i := 0;\n2: d := x_j + 1;\n3: d := d .- x_k;\n4: LOOP x_j DO\n5:     IF d != 0 THEN\n6:         x_i := x_i + 1;\n7:         d := d .- x_k;\n8:     ENDIF\n9: ENDLOOP\n```\n**Korrektheit:** Da $x_k \\ge 1$, gilt $\\lfloor x_j / x_k \\rfloor \\le x_j$, sodass `LOOP x_j` garantiert oft genug iteriert. Genau für $q = \\lfloor x_j / x_k \\rfloor$ Runden ist $d > 0$, danach bleibt $d = 0$ und $x_i = q$.',
      '**2. Modulo ($x_i := x_j \\;\\text{MOD}\\; x_k$, gegeben $x_k > 0$):**\nNutze $x_j \\bmod x_k = x_j - (x_j \\;\\text{DIV}\\; x_k) \\cdot x_k$:\n```\n1: q := x_j DIV x_k;\n2: p := q * x_k;\n3: x_i := x_j .- p;\n```',
    ],
    commonPitfalls: [
      'Achte auf den Randfall, dass $x_k$ exakt in $x_j$ aufgeht (z. B. $6 \\;\\text{DIV}\\; 3 = 2$): Ohne das `+ 1` in `d := x_j + 1` würde nach dem vorletzten Schritt $d = 0$ entstehen und man wäre um $1$ off-by-one!',
    ],
  },
  {
    id: 'lw-orig-12a',
    title: 'Wachstumslemma: Dreifach geschachtelte LOOP-Schleife',
    topic: 'Ackermann & Wachstumslemma',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Bestimmen Sie mithilfe der Induktionsregeln aus VL-10 eine möglichst kleine natürliche Zahl $m_P$, sodass $F_P(n) < A(m_P, n)$ für alle $n \\in \\mathbb{N}$ gilt:',
    codeBlock:
      '1: LOOP x1 DO\n2:     LOOP x2 DO\n3:         LOOP x3 DO\n4:             x4 := x4 + 1\n5:         ENDLOOP\n6:     ENDLOOP\n7: ENDLOOP',
    hints: [
      'Starte innen bei der Basiszuweisung ($m = 2$) und addiere für jede umschließende `LOOP`-Schleife $+1$.',
    ],
    solutionSteps: [
      '**Schrittweise Annotation nach den VL-10-Regeln (Basis $= 2$, `LOOP` $= +1$):**\n```\n1: LOOP x1 DO               // m = 4 + 1 = 5  =>  < A(5, n)\n2:     LOOP x2 DO           // m = 3 + 1 = 4  =>  < A(4, n)\n3:         LOOP x3 DO       // m = 2 + 1 = 3  =>  < A(3, n)\n4:             x4 := x4 + 1 // Basiszuweisung =>  m = 2 (< A(2, n))\n5:         ENDLOOP\n6:     ENDLOOP\n7: ENDLOOP\n```\nSomit gilt $m_P = 5$, also $F_P(n) < A(5, n)$ für alle $n \\in \\mathbb{N}$.',
    ],
  },
  {
    id: 'lw-orig-12b',
    title: 'Wachstumslemma: Gemischtes LOOP-Programm mit Nachlauf',
    topic: 'Ackermann & Wachstumslemma',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Bestimmen Sie mithilfe der Induktionsregeln aus VL-10 eine möglichst kleine natürliche Zahl $m_P$, sodass $F_P(n) < A(m_P, n)$ für alle $n \\in \\mathbb{N}$ gilt:',
    codeBlock:
      '1:  x1 := x1 + 1;\n2:  LOOP x2 DO\n3:      x0 := x0 + 1;\n4:  ENDLOOP\n5:  LOOP x3 DO\n6:      LOOP x4 DO\n7:          x0 := x0 + 1;\n8:      ENDLOOP\n9:  ENDLOOP\n10: x2 := x2 + 1;',
    hints: [
      'Bestimme erst die 4 Blöcke: Zeile 1 ($2$), Zeilen 2–4 ($3$), Zeilen 5–9 ($4$), Zeile 10 ($2$).',
    ],
    solutionSteps: [
      '- Teilblöcke: $B_1$ (Zeile 1): $2$; $B_2$ (Zeilen 2–4): $3$; $B_3$ (Zeilen 5–9): $4$; $B_4$ (Zeile 10): $2$.\n- Komposition: $(B_1; B_2) \\implies \\max(2, 3) + 1 = 4$; $(B_3; B_4) \\implies \\max(4, 2) + 1 = 5$; Gesamt $\\max(4, 5) + 1 = 6$.\nSomit gilt $m_P = 6$, also $F_P(n) < A(6, n)$.',
    ],
  },
  {
    id: 'lw-gen-1',
    title: 'Wachstumslemma-Training: Doppelschleife mit `+ 3`-Vorlauf',
    topic: 'Ackermann & Wachstumslemma',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Bestimmen Sie mithilfe der Induktionsregeln aus VL-10 eine möglichst kleine natürliche Zahl $m_P$, sodass $F_P(n) < A(m_P, n)$ für alle $n \\in \\mathbb{N}$ gilt:',
    codeBlock:
      '1:  x1 := x0 + 1;\n2:  x2 := x1 + 3;\n3:  LOOP x1 DO\n4:      LOOP x2 DO\n5:          x0 := x0 + 1;\n6:          x3 := x0 + 1;\n7:      ENDLOOP\n8:  ENDLOOP',
    hints: [
      'Zerlege `x2 := x1 + 3` in drei Basiszuweisungen mit `+ 1` und klammere die 4 Zuweisungen in Zeilen 1–2 binär!',
    ],
    solutionSteps: [
      '- Zeilen 1–2: 4 Basiszuweisungen, binär geklammert $((2, 2)\\to 3); ((2, 2)\\to 3) \\implies m_{\\text{1–2}} = 4$.\n- Zeilen 3–8: Rumpf (Zeilen 5–6) hat $m = 3$, innere Schleife $m = 4$, äußere Schleife $m_{\\text{3–8}} = 5$.\n- Gesamt: $m_P = \\max(4, 5) + 1 = 6$.',
    ],
  },
  {
    id: 'lw-gen-2a',
    title: 'LOOP-Berechenbarkeit eines Polynoms $f(n) = an^2 + bn + c$',
    topic: 'LOOP-Konstruktion',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Seien $a, b, c \\in \\mathbb{N}_0$ feste Konstanten. Zeigen Sie durch Angabe eines $\\text{LOOP}$-Programms (Addition und Multiplikation dürfen als Makros verwendet werden), dass $f(n) = an^2 + bn + c$ $\\text{LOOP}$-berechenbar ist.',
    hints: [
      'Berechne schrittweise $n^2 = n \\cdot n$, $a \\cdot n^2$, $b \\cdot n$, addiere beide und inkrementiere $c$-mal um $1$.',
    ],
    solutionSteps: [
      'Mit Eingabe $n$ in $x_1$ und Ausgabe in $x_0$:\n1. $x_2 := x_1 \\cdot x_1$ ($n^2$)\n2. $x_3 := a \\cdot x_2$ ($a$-fache Addition)\n3. $x_4 := b \\cdot x_1$\n4. $x_0 := x_3 + x_4$\n5. $c$-mal `x0 := x0 + 1`.\nDa alle verwendeten Makros $\\text{LOOP}$-berechenbar sind, ist $f$ $\\text{LOOP}$-berechenbar.',
    ],
  },
  {
    id: 'lw-gen-2b',
    title: 'LOOP-Programm für die $k$-te Fibonacci-Zahl',
    topic: 'LOOP-Konstruktion',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Geben Sie ein $\\text{LOOP}$-Programm an, das für eine Eingabe $k \\in \\mathbb{N}_{>0}$ in $x_1$ die $k$-te Fibonacci-Zahl $F_k$ (mit $F_1 = 1, F_2 = 1, F_k = F_{k-1} + F_{k-2}$) in $x_0$ ausgibt. Begründen Sie kurz die Korrektheit.',
    hints: [
      'Starte mit $x_0 := 0$ ($= F_0$) und $x_2 := 1$ ($= F_1$) und führe in `LOOP x1` simultan $(x_0, x_2) \\leftarrow (x_2, x_0 + x_2)$ aus!',
    ],
    solutionSteps: [
      '**Programm (Eingabe $k$ in $x_1$, Ausgabe $F_k$ in $x_0$):**\n```\n1: x0 := 0;\n2: x2 := 1;\n3: LOOP x1 DO\n4:     x3 := x0 + x2;\n5:     x0 := x2;\n6:     x2 := x3;\n7: ENDLOOP\n```',
      '**Korrektheit (Schleifeninvariante):** Vor dem ersten Durchlauf ($i = 0$) gilt $(x_0, x_2) = (0, 1) = (F_0, F_1)$. In jedem Durchlauf wird $(x_0, x_2) \\leftarrow (x_2, x_0 + x_2) = (F_{i+1}, F_{i+2})$ aktualisiert. Nach $k$ Durchläufen steht also $F_k$ in $x_0$ (funktioniert für alle $k \\ge 1$, inkl. $k = 1, 2$, ohne Sonderfallabfrage).',
    ],
  },
  {
    id: 'lw-orig-13',
    title: 'Injektivität von LOOP-Programmen ($L_{\\text{inj}}$) ist unentscheidbar',
    topic: 'Unterprogrammtechnik für LOOP',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Wir betrachten LOOP-Programme mit einer Eingabe aus $\\mathbb{N}_0$ und einer Ausgabe in $\\mathbb{N}_0$. Zeigen Sie mithilfe der **Unterprogrammtechnik**, dass die folgende Sprache unentscheidbar ist (inkl. Berechenbarkeit und Korrektheit):\n\n$$L_{\\text{inj}} = \\{\\langle P \\rangle \\mid f_P \\text{ ist injektiv}\\}$$',
    hints: [
      'Reduziere vom Komplement $\\overline{H_\\varepsilon}$: Konstruiere ein LOOP-Programm $P_M$, das bei Eingabe $n$ die TM $M$ auf $\\varepsilon$ für höchstens $n$ Schritte simuliert — bei Halt gib $0$ aus, sonst $n$!',
    ],
    solutionSteps: [
      '**Annahme:** Eine TM $M_{\\text{inj}}$ entscheidet $L_{\\text{inj}}$. Wir konstruieren eine TM $M_{\\overline{H_\\varepsilon}}$, die das unentscheidbare Komplement $\\overline{H_\\varepsilon}$ entscheidet.',
      '**Konstruktion von $M_{\\overline{H_\\varepsilon}}$ bei Eingabe $x$:**\n1. Falls $x \\notin G$ (ungültige Gödelnummer), **akzeptiere** sofort (da $x \\in \\overline{H_\\varepsilon}$).\n2. Für $x = \\langle M \\rangle$: Konstruiere das LOOP-Programm $P_M$, das bei Eingabe $n \\in \\mathbb{N}_0$ mittels einer `LOOP n`-Schleife die TM $M$ auf $\\varepsilon$ für maximal $n$ Schritte simuliert:\n$$f_{P_M}(n) = \\begin{cases} 0, & \\text{falls } M \\text{ auf } \\varepsilon \\text{ innerhalb von } n \\text{ Schritten hält}, \\\\ n, & \\text{sonst.} \\end{cases}$$\n3. Rufe $M_{\\text{inj}}(\\langle P_M \\rangle)$ auf und übernimm dessen Ausgabe.\n\n**Gültigkeit & Berechenbarkeit:** Wie in der TM-Simulation aus VL-09 lässt sich die äußere `WHILE`-Schleife durch `LOOP n` ersetzen; das Ergebnis ist ein gültiges LOOP-Programm, dessen Beschreibung $\\langle P_M \\rangle$ algorithmisch aus $\\langle M \\rangle$ erzeugt werden kann.',
      '**Korrektheit:**\n- $\\langle M \\rangle \\in \\overline{H_\\varepsilon} \\implies M$ hält auf $\\varepsilon$ nie $\\implies \\forall n : f_{P_M}(n) = n$ (Identität, also injektiv!) $\\implies \\langle P_M \\rangle \\in L_{\\text{inj}} \\implies M_{\\text{inj}}$ und $M_{\\overline{H_\\varepsilon}}$ akzeptieren.\n- $\\langle M \\rangle \\notin \\overline{H_\\varepsilon} \\implies M$ hält auf $\\varepsilon$ nach $t$ Schritten $\\implies f_{P_M}(t) = f_{P_M}(t + 1) = 0$ mit $t \\neq t + 1$ (nicht injektiv!) $\\implies \\langle P_M \\rangle \\notin L_{\\text{inj}} \\implies M_{\\text{inj}}$ und $M_{\\overline{H_\\varepsilon}}$ verwerfen.\nWiderspruch zur Unentscheidbarkeit von $\\overline{H_\\varepsilon}$!',
    ],
    commonPitfalls: [
      'Achtung bei $n = 0$: Selbst wenn $M$ nach $t = 0$ Schritten hält, gilt $f_{P_M}(0) = f_{P_M}(1) = 0$, also immer zwei verschiedene Eingaben mit demselben Funktionswert $0$!',
      'Nicht den Satz von Rice anwenden — Rice gilt für Turingmaschinen, nicht für LOOP-Programme!',
    ],
  },
  {
    id: 'lw-orig-14',
    title: 'Äquivalentes LOOP-Programm zu einem gegebenen WHILE-Programm',
    topic: 'LOOP vs. WHILE (Terminierungsanalyse)',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie das folgende WHILE-Programm (alle verwendeten Makros wie $\\lfloor x/2 \\rfloor$, $\\cdot$, $\\mathbin{\\dot{-}}$ sind einzeln LOOP-berechenbar).\n\nGeben Sie ein **äquivalentes LOOP-Programm** an und begründen Sie präzise, warum Ihr LOOP-Programm äquivalent ist.',
    codeBlock:
      '1: z := 1;\n2: WHILE z != 0 DO\n3:     x := y + 1;\n4:     y := floor(x / 2);\n5:     z := x * y;\n6:     z := z .- (3 * x);\n7: ENDWHILE',
    hints: [
      'Wann ist $z = x \\cdot y \\mathbin{\\dot{-}} 3x = 0$? Genau dann, wenn $y \\le 3$ (da $x = y_{\\text{alt}} + 1 \\ge 1$)!',
      'Wie entwickelt sich $y$ in jedem Durchlauf: $y_{\\text{neu}} = \\lfloor (y_{\\text{alt}} + 1)/2 \\rfloor$? Nach höchstens $y$ Durchläufen (sogar $\\mathcal{O}(\\log y)$) ist $y \\le 3$!',
    ],
    solutionSteps: [
      '**Analyse der Abbruchbedingung & Terminierung:**\nIn jedem Schleifendurchlauf gilt $x = y_{\\text{alt}} + 1 \\ge 1$ und $y_{\\text{neu}} = \\lfloor (y_{\\text{alt}} + 1)/2 \\rfloor$. Danach ist $z = x \\cdot y_{\\text{neu}} \\mathbin{\\dot{-}} 3x = 0 \\iff y_{\\text{neu}} \\le 3$.\n- Solange $y_{\\text{alt}} > 3$ gilt, halbiert sich $y$ ungefähr in jedem Schritt, insbesondere gilt $y_{\\text{neu}} < y_{\\text{alt}}$ (streng fallend!).\n- Ist zu Beginn $y \\le 3$, wird der Rumpf genau $1$-mal ausgeführt und endet sofort mit $z = 0$.\n- Folglich wird die WHILE-Schleife höchstens $y + 1$ Mal durchlaufen!',
      '**Äquivalentes LOOP-Programm (mit oberer Schranke `k := y + 1`):**\n```\n1: k := y + 1;\n2: z := 1;\n3: LOOP k DO\n4:     IF z != 0 THEN\n5:         x := y + 1;\n6:         y := floor(x / 2);\n7:         z := x * y;\n8:         z := z .- (3 * x);\n9:     ENDIF\n10: ENDLOOP\n```',
      '**Äquivalenz:** Da die ursprüngliche WHILE-Schleife nach maximal $y + 1$ Iterationen mit $z = 0$ abbricht, führt das LOOP-Programm exakt dieselben Iterationen aus und überspringt wegen `IF z != 0` alle restlichen Durchläufe ohne Änderung von $x, y, z$.',
    ],
    commonPitfalls: [
      'Das `IF z != 0` im Rumpf ist unverzichtbar! Ohne diese Abfrage würde die LOOP-Schleife nach Erreichen von $z = 0$ weiterrechnen und die Endwerte von $x$ und $y$ verfälschen.',
    ],
  },
  {
    id: 'lw-orig-15',
    title: 'Standardbeweis: Ackermann-Funktion ist nicht LOOP-berechenbar (Satz 2.105)',
    topic: 'Ackermann & Wachstumslemma (Standardbeweis)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen Sie mithilfe des **Wachstumslemmas** ($\\forall \\text{ LOOP-Programm } P\\; \\exists m_P \\in \\mathbb{N}\\; \\forall n \\in \\mathbb{N} : F_P(n) < A(m_P, n)$), dass die **Ackermann-Funktion $A$ nicht LOOP-berechenbar** ist (Skript Satz 2.105), und folgern Sie, dass LOOP nicht Turing-mächtig ist.',
    hints: [
      'Betrachte die einstellige Diagonalfunktion $g(n) := A(n, n)$ und setze im Wachstumslemma $n := m_P$ ein!',
    ],
    solutionSteps: [
      '**Widerspruchsannahme:** Angenommen, die Ackermann-Funktion $A : \\mathbb{N}^2 \\to \\mathbb{N}$ ist LOOP-berechenbar. Dann lässt sich auch die einstellige Funktion $g(n) := A(n, n)$ durch ein LOOP-Programm $P$ berechnen (kopiere Eingabe $x_1$ in $x_2$ und führe das Programm für $A(x_1, x_2)$ aus).',
      '**Anwendung des Wachstumslemmas (Lemma 2.104):** Für das LOOP-Programm $P$ existiert ein $m_P \\in \\mathbb{N}$, sodass für alle $n \\in \\mathbb{N}$ gilt:\n$$F_P(n) < A(m_P, n).$$',
      '**Widerspruch bei $n := m_P$:** Da die Ausgabevariable von $P(m_P)$ den Wert $g(m_P) = A(m_P, m_P)$ enthält und $F_P(m_P)$ das Maximum der Summe aller Ausgabevariablen über alle Eingaben mit Summe $\\le m_P$ ist, folgt:\n$$A(m_P, m_P) = g(m_P) \\le f_P(m_P) \\le F_P(m_P) < A(m_P, m_P) \\quad \\text{(Widerspruch!)}$$',
      '**Folgerung:** $A$ ist nicht LOOP-berechenbar. Da $A$ laut Vorlesung (Satz 2.99) jedoch Turing-berechenbar (sogar total!) ist, sind LOOP-Programme nicht Turing-mächtig.',
    ],
    commonPitfalls: [
      'Wichtig: Auf die Diagonale $g(n) = A(n, n)$ einschränken, damit die Eingabesumme gleich $n$ (und nicht $2n$) ist — sonst müsste man $F_P(2 m_P)$ abschätzen!',
    ],
  },
];
