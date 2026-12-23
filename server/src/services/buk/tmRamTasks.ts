import { BukProofItem, BukProofCollectionMeta } from './types';

export const TM_RAM_META: BukProofCollectionMeta = {
  typeId: 'buk_proof_tm_ram',
  title: 'TM, RAM, Kostenmaße & Diagonalisierung',
  shortTitle: 'TM, RAM & Diagonalisierung',
  description:
    'Diagonalisierungsbeweise, Überabzählbarkeit, Konfigurationsschranken für Turingmaschinen sowie Laufzeitanalysen von RAM-Programmen im uniformen und logarithmischen Kostenmaß.',
  wikiSlug: 'buk-tm-ram',
};

export const TM_RAM_TASKS: BukProofItem[] = [
  {
    id: 'tmram-orig-1',
    title: 'Diagonalisierung für $L_b = \\{(10)^i \\mid M_i \\text{ akzeptiert } (10)^i \\text{ nicht}\\}$',
    topic: 'Diagonalisierung',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Sei $M_i$ die $i$-te Turingmaschine in der kanonischen Aufzählung aller Gödelnummern. Zeigen Sie per **Diagonalisierung**, dass die Sprache\n\n$$L_b := \\{(10)^i \\mid M_i \\text{ akzeptiert } (10)^i \\text{ nicht}\\}$$\n\nunentscheidbar ist.',
    hints: [
      'Widerspruchsannahme: $M_b = M_j$ entscheidet $L_b$. Führe die Fallunterscheidung für $(10)^j \\in L_b$ vs. $(10)^j \\notin L_b$ durch.',
    ],
    solutionSteps: [
      '**Widerspruchsannahme:** Angenommen, $L_b$ wird von einer TM $M_b$ entschieden. Dann existiert ein Index $j \\in \\mathbb{N}$ mit $M_b = M_j$. Betrachte $(10)^j$:',
      '**Fall 1 ($(10)^j \\in L_b$):** Nach Definition von $L_b$ akzeptiert $M_j$ das Wort $(10)^j$ nicht $\\implies (10)^j \\notin L(M_j) = L_b$ — **Widerspruch**!',
      '**Fall 2 ($(10)^j \\notin L_b$):** Da $(10)^j$ die Form $(10)^i$ hat, muss $M_j$ nach Definition von $L_b$ das Wort $(10)^j$ akzeptieren $\\implies (10)^j \\in L(M_j) = L_b$ — **Widerspruch**!',
      '**Fazit:** $L_b$ ist unentscheidbar.',
    ],
  },
  {
    id: 'tmram-orig-2',
    title: 'Existenz unentscheidbarer Sprachen ohne Vorwissen',
    topic: 'Abzählbarkeit vs. Überabzählbarkeit',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass **unentscheidbare Sprachen existieren**. Sie dürfen hierfür nicht die Existenz anderer unentscheidbarer Sprachen voraussetzen oder Aussagen benutzen, die die Existenz unentscheidbarer Sprachen voraussetzen.',
    hints: [
      'Vergleiche die Mächtigkeit der Menge aller Turingmaschinen (abzählbar) mit der Menge aller Sprachen $\\mathcal{P}(\\{0, 1\\}^*)$ (überabzählbar per Cantor-Diagonalisierung).',
    ],
    solutionSteps: [
      '**1. Abzählbarkeit der TMs:** Jede TM besitzt eine endliche Gödelnummer $\\langle M \\rangle \\in \\{0, 1\\}^*$. Da $\\{0, 1\\}^*$ abzählbar ist, gibt es höchstens abzählbar viele TMs und somit höchstens abzählbar viele entscheidbare Sprachen.',
      '**2. Überabzählbarkeit von $\\mathcal{P}(\\mathbb{N})$:** Angenommen, $\\mathcal{P}(\\mathbb{N})$ wäre abzählbar als $S_0, S_1, \\dots$. Definiere $\\overline{S}_{\\text{diag}} := \\{i \\in \\mathbb{N} \\mid i \\notin S_i\\}$. Dann existiert ein $k$ mit $\\overline{S}_{\\text{diag}} = S_k$, was zu $k \\in S_k \\iff k \\notin S_k$ führt (Widerspruch!). Da $\\{0, 1\\}^*$ bijektiv zu $\\mathbb{N}$ ist, ist auch $\\mathcal{P}(\\{0, 1\\}^*)$ überabzählbar.',
      '**Fazit:** Es gibt mehr Sprachen als Turingmaschinen — also existieren (überabzählbar viele) unentscheidbare Sprachen.',
    ],
  },
  {
    id: 'tmram-orig-3',
    title: 'RAM-Laufzeitanalyse: Berechnung von $2^n$',
    topic: 'Registermaschine & Kostenmaße',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie das folgende RAM-Programm mit Eingabe $n \\in \\mathbb{N}_0$ in Register $c(1)$:\n\n1. Welche Funktion berechnet das RAM-Programm in Register $c(2)$?\n2. Analysieren Sie die Laufzeit im **uniformen** sowie im **logarithmischen Kostenmaß** (in Abhängigkeit von $n$).',
    codeBlock:
      '1:  CLOAD 1\n2:  STORE 2\n3:  LOAD 1\n4:  IF C(0) = 0 THEN GOTO 11\n5:  CSUB 1\n6:  STORE 1\n7:  LOAD 2\n8:  CMULT 2\n9:  STORE 2\n10: GOTO 3\n11: END',
    hints: [
      'Register $c(2)$ wird $n$-mal verdoppelt ($2^n$). Welche Bitlänge hat $2^i$ im $i$-ten Schleifendurchlauf?',
    ],
    solutionSteps: [
      '**Teil 1:** Register $c(2)$ wird mit $1$ initialisiert. In jedem Schleifendurchlauf wird $c(1)$ um $1$ dekrementiert und $c(2)$ verdoppelt (`CMULT 2`). Die Schleife endet nach exakt $n$ Durchläufen ($c(1) = 0$), sodass am Ende $c(2) = 2^n$ gilt.',
      '**Teil 2a (Uniformes Kostenmaß):** Vor der Schleife laufen $2$ Befehle; jeder der $n$ Schleifendurchläufe führt $8$ Befehle aus, plus finaler Abbruchtest und `END` $\\implies 8n + 5 = \\Theta(n)$.',
      '**Teil 2b (Logarithmisches Kostenmaß):**\n- Register $c(1)$ enthält Werte $\\le n$, hat also Bitlänge $\\mathcal{O}(\\log n)$ pro Durchlauf ($n \\cdot \\mathcal{O}(\\log n) = \\mathcal{O}(n \\log n)$ gesamt).\n- Register $c(2)$ hat im $i$-ten Durchlauf ($i = 1, \\dots, n$) den Wert $2^i$ mit Binärlänge $\\lfloor \\log_2(2^i) \\rfloor + 1 = i + 1 = \\Theta(i)$.\n- Aufsummiert über alle $n$ Durchläufe ergibt sich:\n$$\\sum_{i=1}^n \\bigl(\\mathcal{O}(\\log n) + \\Theta(i)\\bigr) = \\mathcal{O}(n \\log n) + \\Theta\\!\\left(\\frac{n(n+1)}{2}\\right) = \\Theta(n^2).$$',
    ],
    commonPitfalls: [
      'Im logarithmischen Kostenmaß immer **beide** Register ($c(1)$ und $c(2)$) abschätzen und zeigen, dass $\\sum_{i=1}^n i = \\Theta(n^2)$ den Term $\\mathcal{O}(n \\log n)$ dominiert!',
    ],
  },
  {
    id: 'tmram-orig-4',
    title: 'Konfigurationsanzahl einer platzbeschränkten Turingmaschine',
    topic: 'TM-Konfigurationen',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Sei $M = (Q, \\Sigma, \\Gamma, B, q_0, \\bar{q}, \\delta)$ eine deterministische 1-Band-TM, die auf jeder Eingabe $w$ der Länge $n \\ge 1$ höchstens $42n$ Bandzellen benutzt. Zeigen Sie:\n\n1. $M$ erreicht höchstens $|Q| \\cdot |\\Gamma|^{42n} \\cdot 42n$ verschiedene Konfigurationen.\n2. Falls $M$ auf $w$ terminiert, hält $M$ nach höchstens $|Q| \\cdot |\\Gamma|^{42n} \\cdot 42n$ Schritten.',
    hints: [
      '1. Produktregel über Zustand ($|Q|$), Bandinhalt ($|\\Gamma|^{42n}$) und Kopfposition ($42n$). 2. Schubfachprinzip + Determinismus!',
    ],
    solutionSteps: [
      '**Teil 1:** Eine Konfiguration besteht eindeutig aus Zustand ($|Q|$), Inhalt der $42n$ Zellen ($|\\Gamma|^{42n}$) und Kopfposition ($42n$) $\\implies$ höchstens $K := |Q| \\cdot |\\Gamma|^{42n} \\cdot 42n$ Konfigurationen.',
      '**Teil 2:** Nach mehr als $K$ Schritten wiederholt sich nach dem Schubfachprinzip mindestens eine Konfiguration $C$. Da $M$ deterministisch ist, gerät sie ab der Wiederholung in eine Endlosschleife. Terminiert $M$, hält sie daher nach höchstens $K$ Schritten.',
    ],
  },
  {
    id: 'tmram-orig-5',
    title: 'Abzählbar vs. Rekursiv aufzählbar',
    topic: 'Abzählbarkeit & Berechenbarkeit',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen oder widerlegen Sie für eine Sprache $L \\subseteq \\{0, 1\\}^*$:\n\n1. Wenn $L$ abzählbar ist, dann ist $L$ auch rekursiv aufzählbar.\n2. Wenn $L$ rekursiv aufzählbar ist, dann ist $L$ auch abzählbar.',
    hints: [
      'Jede Sprache $L \\subseteq \\{0, 1\\}^*$ ist Teilmenge der abzählbaren Menge $\\{0, 1\\}^*$, aber nicht jede Sprache hat einen Aufzähler!',
    ],
    solutionSteps: [
      '**1. FALSCH:** $\\overline{H} \\subseteq \\{0, 1\\}^*$ ist als Teilmenge einer abzählbaren Menge abzählbar, aber bekanntlich nicht rekursiv aufzählbar.',
      '**2. WAHR:** Jede rekursiv aufzählbare Sprache $L \\subseteq \\{0, 1\\}^*$ ist Teilmenge der abzählbaren Menge $\\{0, 1\\}^*$ und somit abzählbar.',
    ],
  },
  {
    id: 'tmram-orig-6',
    title: 'RAM-Laufzeit in der Bitlänge $n$ der Eingabe: $2^{2^m}$',
    topic: 'Registermaschine & Bitlänge der Eingabe',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie das folgende RAM-Programm mit einer Eingabe $m \\ge 0$ in Register $c(1)$, wobei $m$ eine **Binärzahl mit $n$ Bits** ist:\n\n1. Welcher Wert steht bei Termination in Register $c(2)$?\n2. Analysieren Sie die Worst-Case-Laufzeit im **uniformen** Kostenmaß **in Abhängigkeit von $n$**.\n3. Analysieren Sie die Worst-Case-Laufzeit im **logarithmischen** Kostenmaß **in Abhängigkeit von $n$**.',
    codeBlock:
      '1:  CLOAD 2\n2:  STORE 2\n3:  LOAD 1\n4:  IF C(0) > 0 THEN GOTO 6\n5:  END\n6:  CSUB 1\n7:  STORE 1\n8:  LOAD 2\n9:  MULT 2\n10: STORE 2\n11: GOTO 3',
    hints: [
      'Für eine $n$-Bit-Zahl gilt im Worst-Case $m = 2^n - 1 = \\Theta(2^n)$! In Durchlauf $i$ hat $c(2) = 2^{2^i}$ die Bitlänge $\\Theta(2^i)$.',
    ],
    solutionSteps: [
      '**Teil 1:** Register $c(2)$ wird mit $2$ initialisiert und in jedem der $m$ Schleifendurchläufe quadriert (`LOAD 2; MULT 2; STORE 2`). Nach $i$ Durchläufen gilt per Induktion $c(2) = 2^{2^i}$, bei Termination ($i = m$) also $c(2) = 2^{2^m}$.',
      '**Teil 2 (Uniform in Abhängigkeit von $n$):** Da $m$ eine $n$-Bit-Binärzahl ist, gilt im Worst-Case $2^{n-1} \\le m \\le 2^n - 1$, also $m = \\Theta(2^n)$. Jeder der $m$ Schleifendurchläufe führt konstant viele ($8$) Befehle aus $\\implies \\Theta(m) = \\Theta(2^n)$.',
      '**Teil 3 (Logarithmisch in Abhängigkeit von $n$):**\n- Die Zugriffe auf Register $c(1)$ (Zähler $\\le m < 2^n$) kosten pro Durchlauf $\\mathcal{O}(\\log m) = \\mathcal{O}(n)$, insgesamt über $\\Theta(2^n)$ Runden also $\\mathcal{O}(n \\cdot 2^n)$.\n- Register $c(2) = 2^{2^i}$ hat im $i$-ten Durchlauf die Bitlänge $\\log_2(2^{2^i}) + 1 = 2^i + 1 = \\Theta(2^i)$.\n- Summiert über $i = 1, \\dots, m$ (geometrische Reihe) dominiert der letzte Durchlauf:\n$$\\sum_{i=1}^m \\bigl(\\mathcal{O}(n) + \\Theta(2^i)\\bigr) = \\Theta(2^{m+1}) = \\Theta(2^{2^n}).$$',
    ],
    commonPitfalls: [
      'Genau lesen, in **welcher Variable** die Laufzeit gefragt ist! Hier ist $n$ die **Bitlänge** von $m$ ($m = \\Theta(2^n)$), nicht der Zahlenwert selbst — daher doppelt exponentiell $\\Theta(2^{2^n})$!',
    ],
  },
  {
    id: 'tmram-orig-7a',
    title: '1-Band-Turingmaschine für gerade Palindrome $L = \\{ww^{-1}\\}$',
    topic: 'TM-Entwurf & Laufzeit',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Sei $L = \\{w w^{-1} \\mid w \\in \\{0, 1\\}^*\\}$. Beschreiben Sie eine möglichst effiziente **1-Band-Turingmaschine**, die $L$ entscheidet, und analysieren Sie deren Zeit- und Speicherplatzbedarf.',
    hints: [
      'Streiche abwechselnd das erste unmarkierte Zeichen links und vergleiche es mit dem letzten unmarkierten Zeichen rechts.',
    ],
    solutionSteps: [
      '**Algorithmus (1-Band-TM):**\n1. Falls das Band leer ist ($B$ unter dem Kopf), **akzeptiere** sofort.\n2. Lies das erste nicht-leere Zeichen links (`0` oder `1`), merke es im endlichen Zustand (je ein Zustandspfad für `0` und `1`) und überschreibe es mit $B$.\n3. Laufe nach rechts bis zum ersten Blank $B$, gehe einen Schritt nach links:\n   - Steht dort bereits $B$ (d. h. das Wort hatte ungerade Länge), **verwirf**.\n   - Vergleiche das rechte Randzeichen mit dem im Zustand gespeicherten Zeichen: Bei Ungleichheit **verwirf**; bei Gleichheit überschreibe es mit $B$.\n4. Laufe zurück bis zum linken Blank $B$, gehe einen Schritt nach rechts und wiederhole ab Schritt 1.',
      '**Zeit- und Platzanalyse:**\n- **Platz:** Die TM verlässt die $n$ Eingabezellen (plus die 2 Rand-Blanks) nie $\\implies \\mathcal{O}(n)$.\n- **Zeit:** In Runde $k$ ($k = 0, \\dots, n/2 - 1$) läuft der Kopf über $n - 2k$ Zellen hin und zurück $\\implies \\sum_{k=0}^{n/2 - 1} 2(n - 2k) = \\Theta(n^2)$.',
    ],
    commonPitfalls: [
      'Vergiss nicht den Fall **ungerader Wortlänge** (z. B. `0` oder `101` liegt *nicht* in $\\{ww^{-1}\\}$!) sowie das leere Wort $\\varepsilon \\in L$.',
    ],
  },
  {
    id: 'tmram-orig-7b',
    title: '2-Band-Turingmaschine für gerade Palindrome $L = \\{ww^{-1}\\}$',
    topic: 'TM-Entwurf & Laufzeit',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Sei $L = \\{w w^{-1} \\mid w \\in \\{0, 1\\}^*\\}$. Beschreiben Sie eine **2-Band-Turingmaschine**, die $L$ in **linearer Zeit** entscheidet, und analysieren Sie Zeit- und Speicherplatzbedarf.',
    hints: [
      'Kopiere die Eingabe auf Band 2, prüfe dabei gerade Länge, laufe auf Band 1 zurück an den Anfang und vergleiche Band 1 vorwärts gegen Band 2 rückwärts!',
    ],
    solutionSteps: [
      '**Algorithmus:**\n1. Kopiere das Wort von Band 1 auf Band 2 und zähle im Zustand modulo 2 mit, ob die Länge gerade ist (bei ungerader Länge sofort verwerfen).\n2. Bewege Kopf 1 zurück an den Wortanfang (Kopf 2 bleibt am Ende).\n3. Vergleiche zeichenweise, indem Kopf 1 nach rechts und Kopf 2 nach links läuft.',
      '**Analyse:** Platzbedarf $\\mathcal{O}(n)$, Zeitbedarf $3n + \\mathcal{O}(1) = \\mathcal{O}(n)$ (quadratisch schneller als 1 Band!).',
    ],
  },
  {
    id: 'tmram-orig-8a',
    title: 'DFA-Diagonalisierung: $L = \\{\\langle A \\rangle \\mid \\langle A \\rangle \\notin L(A)\\}$ ist nicht regulär',
    topic: 'Diagonalisierung',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Angenommen, jedem deterministischen endlichen Automaten (DFA) $A$ über $\\{0, 1\\}$ ist eine eindeutige binäre Kodierung $\\langle A \\rangle \\in \\{0, 1\\}^*$ zugeordnet. Zeigen Sie per **Diagonalisierung**, dass die Sprache\n\n$$L = \\{\\langle A \\rangle \\mid A \\text{ ist ein DFA und } \\langle A \\rangle \\notin L(A)\\}$$\n\n**nicht regulär** ist.',
    hints: [
      'Widerspruchsannahme: Es existiert ein DFA $A^*$ mit $L(A^*) = L$. Teste $\\langle A^* \\rangle$!',
    ],
    solutionSteps: [
      '**Widerspruchsannahme:** Angenommen, $L$ ist regulär. Dann existiert ein DFA $A^*$ mit $L(A^*) = L$. Betrachte $\\langle A^* \\rangle$:',
      '- **Fall 1 ($\\langle A^* \\rangle \\in L$):** Nach Def. von $L$ gilt $\\langle A^* \\rangle \\notin L(A^*) = L$ — **Widerspruch**!',
      '- **Fall 2 ($\\langle A^* \\rangle \\notin L$):** Da $A^*$ ein gültiger DFA ist, folgt $\\langle A^* \\rangle \\in L(A^*) = L$ — **Widerspruch**!',
      '**Fazit:** $L$ ist nicht regulär.',
    ],
  },
  {
    id: 'tmram-orig-8b',
    title: 'Abzählbarkeit der endlichen Zahlentupel $\\mathbb{N}^*$',
    topic: 'Abzählbarkeit',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass die Menge $\\mathbb{N}^* = \\bigcup_{n \\in \\mathbb{N}} \\mathbb{N}^n$ aller endlichen Tupel natürlicher Zahlen **abzählbar** ist.',
    hints: [
      'Nutze die Primfaktor-Gödelisierung $(a_1, \\dots, a_k) \\mapsto p_1^{a_1 + 1} \\cdots p_k^{a_k + 1}$ (oder Aufzählung nach aufsteigender Summe $k + \\sum a_i$)!',
    ],
    solutionSteps: [
      '**Beweis (Primzahlkodierung):** Definiere $g : \\mathbb{N}^* \\to \\mathbb{N}_{\\ge 1}$ durch $g(()) := 1$ und $g(a_1, \\dots, a_k) := p_1^{a_1+1} \\cdot p_2^{a_2+1} \\cdots p_k^{a_k+1}$ ($p_i$ = $i$-te Primzahl). Wegen der eindeutigen Primfaktorzerlegung und $a_i + 1 \\ge 1$ ist $g$ **injektiv** nach $\\mathbb{N}$, was eine Surjektion $\\mathbb{N} \\to \\mathbb{N}^*$ liefert. Also ist $\\mathbb{N}^*$ abzählbar.',
    ],
  },
  {
    id: 'tmram-orig-9',
    title: 'Simulation: Beidseitig vs. einseitig unendliches Band einer 1-Band-TM',
    topic: 'TM-Simulation',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass jede deterministische 1-Band-TM $M$ mit beidseitig unendlichem Band durch eine 1-Band-TM $M\'$ mit **einseitig unendlichem Band** (Positionen $p \\ge 0$) simuliert werden kann. Geben Sie den asymptotischen Zeitverlust für $t(n)$ Schritte an.',
    hints: [
      'Falte das Band bei Position $0$ zu **zwei Spuren** zusammen (obere Spur: $1, 2, 3, \\dots$; untere Spur: $0, -1, -2, \\dots$; Marker $\\#$ auf Position $0$).',
    ],
    solutionSteps: [
      '**Bandfaltung:** Nutze das Alphabet $\\{\\#\\} \\cup (\\Gamma \\times \\Gamma)$ mit Marker $\\#$ auf Position $0$. Position $k \\ge 1$ speichert $(a_k, a_{1-k})$ (obere Spur: Zellen $1, 2, \\dots$; untere Spur: Zellen $0, -1, \\dots$).',
      '**Übergänge:** Im Zustand merkt sich $M\'$ die aktive Spur. Auf der oberen Spur bleiben $L, R$ erhalten, auf der unteren sind sie invertiert ($L \\leftrightarrow R$). Bei Lesen von $\\#$ kehrt $M\'$ nach Position $1$ um und wechselt die Spur.',
      '**Laufzeit:** Jeder Schritt von $M$ kostet maximal 2 Schritte auf $M\'$, insgesamt $\\mathcal{O}(t(n))$ (konstanter Overhead).',
    ],
  },
  {
    id: 'tmram-orig-10a',
    title: 'Die $\\pi$-Falle (Teil 1): Einzelne Dezimalziffern $L_a = \\{\\pi_i \\mid M_i \\text{ akz. } \\pi_i \\text{ nicht}\\}$',
    topic: 'Endliche Sprachen vs. Diagonalisierung',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Sei $(M_i)_{i \\in \\mathbb{N}}$ die kanonische Aufzählung aller TMs und $\\pi_j$ die $j$-te Dezimalziffer von $\\pi = 3.14159\\dots$ (z. B. $\\pi_1 = 3, \\pi_4 = 1$). Entscheiden und beweisen Sie, ob folgende Sprache entscheidbar ist:\n\n$$L_a := \\{\\pi_i \\mid i \\in \\mathbb{N},\\; M_i \\text{ akzeptiert } \\pi_i \\text{ nicht}\\}$$',
    hints: [
      'Wie viele verschiedene Elemente kann $L_a$ überhaupt höchstens enthalten?',
    ],
    solutionSteps: [
      '**Behauptung:** $L_a$ ist **entscheidbar**!',
      '**Beweis:** Jedes $\\pi_i$ ist eine einzelne Dezimalziffer, also gilt $L_a \\subseteq \\{0, 1, 2, 3, 4, 5, 6, 7, 8, 9\\}$. Damit ist $L_a$ **endlich** ($|L_a| \\le 10$), und jede endliche Sprache ist entscheidbar.',
    ],
  },
  {
    id: 'tmram-orig-10b',
    title: 'Die $\\pi$-Falle (Teil 2): Präfixe $L_b = \\{\\Pi(i) \\mid M_i \\text{ akz. } \\Pi(i) \\text{ nicht}\\}$',
    topic: 'Diagonalisierung',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Sei $(M_i)_{i \\in \\mathbb{N}}$ die kanonische Aufzählung aller TMs und $\\Pi(j)$ das Wort aus den ersten $j$ Dezimalziffern von $\\pi$ (z. B. $\\Pi(4) = 3141$). Entscheiden und beweisen Sie, ob folgende Sprache entscheidbar ist:\n\n$$L_b := \\{\\Pi(i) \\mid i \\in \\mathbb{N},\\; M_i \\text{ akzeptiert } \\Pi(i) \\text{ nicht}\\}$$',
    hints: [
      'Alle $\\Pi(i)$ haben verschiedene Längen ($|\\Pi(i)| = i$), sind also paarweise verschieden $\\implies$ Diagonalisierung!',
    ],
    solutionSteps: [
      '**Behauptung:** $L_b$ ist **unentscheidbar** (Diagonalisierung).',
      '**Beweis:** Angenommen, $M_j$ entscheidet $L_b$. Da $i \\mapsto \\Pi(i)$ wegen $|\\Pi(i)| = i$ injektiv ist, betrachten wir $\\Pi(j)$:\n- $\\Pi(j) \\in L_b \\implies M_j$ akzeptiert $\\Pi(j) \\implies \\Pi(j) \\notin L_b$ (Widerspruch!).\n- $\\Pi(j) \\notin L_b \\implies M_j$ akzeptiert $\\Pi(j)$ nicht $\\implies \\Pi(j) \\in L_b$ (Widerspruch!).',
    ],
  },
  {
    id: 'tmram-gen-1',
    title: 'RAM-Laufzeitanalyse: Wiederholtes Quadrieren $2^{2^n}$ (in Abhängigkeit von $n$)',
    topic: 'Registermaschine & Kostenmaße',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Betrachten Sie folgendes RAM-Programm mit Eingabe $n \\in \\mathbb{N}_0$ in Register $c(1)$:\n\n1. Welcher Wert steht bei Termination in Register $c(2)$?\n2. Bestimmen Sie die asymptotische Laufzeit im **uniformen** und im **logarithmischen Kostenmaß** in Abhängigkeit vom Zahlenwert $n$.',
    codeBlock:
      '1:  CLOAD 2\n2:  STORE 2\n3:  LOAD 1\n4:  IF C(0) = 0 THEN GOTO 11\n5:  CSUB 1\n6:  STORE 1\n7:  LOAD 2\n8:  MULT 2\n9:  STORE 2\n10: GOTO 3\n11: END',
    hints: [
      'Nach $i$ Runden gilt $c(2) = 2^{2^i}$ mit Bitlänge $\\Theta(2^i)$.',
    ],
    solutionSteps: [
      '**Teil 1:** $c(2) = 2^{2^n}$.',
      '**Teil 2a (Uniform):** $\\Theta(n)$ Schritte.',
      '**Teil 2b (Logarithmisch):** Im $i$-ten Durchlauf beträgt die Bitlänge von $2^{2^i}$ genau $\\Theta(2^i)$. Summiert: $\\sum_{i=1}^n \\Theta(2^i) = \\Theta(2^n)$.',
    ],
  },
  {
    id: 'tmram-gen-2',
    title: 'RAM-Laufzeitanalyse: Fakultät $m!$',
    topic: 'Registermaschine & Kostenmaße',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Eine RAM erhält im Register $c(1)$ den Wert $1$ und im Register $c(2)$ eine Zahl $m \\ge 1$:\n\n1. Welcher Wert steht bei Termination in $c(1)$?\n2. Analysieren Sie die Laufzeit im **uniformen** und im **logarithmischen Kostenmaß** in Abhängigkeit von $m$.',
    codeBlock:
      '1: LOAD 1\n2: MULT 2\n3: STORE 1\n4: LOAD 2\n5: CSUB 1\n6: STORE 2\n7: IF C(0) > 1 THEN GOTO 1\n8: END',
    hints: [
      'Register $c(1)$ sammelt $m!$. Nutze $\\log_2(m!) = \\Theta(m \\log m)$ und summiere über alle $m - 1$ Runden.',
    ],
    solutionSteps: [
      '**Teil 1:** Bei Termination steht $m!$ in Register $c(1)$.',
      '**Teil 2a (Uniform):** $\\Theta(m)$ Schritte.',
      '**Teil 2b (Logarithmisch):** In Durchlauf $i$ ist die Bitlänge von $c(1)$ höchstens $\\mathcal{O}(i \\log m)$ (und für $i \\ge m/2$ gilt $\\Omega(m \\log m)$). Summiert über alle $m - 1$ Durchläufe ergibt sich $\\Theta(m^2 \\log m)$.',
    ],
  },
  {
    id: 'tmram-gen-3',
    title: 'Diagonalisierung für Halte-Diagonalsprache $L = \\{0^i 1 \\mid M_i \\text{ hält auf } 0^i 1 \\text{ nicht}\\}$',
    topic: 'Diagonalisierung',
    difficulty: 'Knifflig',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Sei $M_1, M_2, \\dots$ die kanonische Aufzählung aller Turingmaschinen. Beweisen Sie direkt per **Diagonalisierung**, dass die Sprache\n\n$$L_{\\text{diag}} = \\{0^i 1 \\mid M_i \\text{ hält auf } 0^i 1 \\text{ nicht}\\}$$\n\nnicht entscheidbar ist.',
    hints: [
      'Achtung: Ein Entscheider $M^*$ hält immer an! Konstruiere aus $M^*$ zuerst eine Hilfsmaschine $M\'$, die bei Akzeptanz von $M^*$ hält und bei Verwerfen von $M^*$ in eine Endlosschleife geht!',
    ],
    solutionSteps: [
      '**Annahme:** $M^*$ entscheidet $L_{\\text{diag}}$. Konstruiere $M\'$: Simuliere $M^*(w)$; falls $M^*$ akzeptiert, halte an; falls $M^*$ verwirft, gehe in eine Endlosschleife.',
      'Es gibt ein $j$ mit $M\' = M_j$. Betrachte $0^j 1$:\n- $0^j 1 \\in L_{\\text{diag}} \\implies M^*$ akzeptiert $0^j 1 \\implies M_j = M\'$ hält auf $0^j 1 \\implies 0^j 1 \\notin L_{\\text{diag}}$ (Widerspruch!).\n- $0^j 1 \\notin L_{\\text{diag}} \\implies M^*$ verwirft $0^j 1 \\implies M_j = M\'$ hält auf $0^j 1$ nicht $\\implies 0^j 1 \\in L_{\\text{diag}}$ (Widerspruch!).',
    ],
    commonPitfalls: [
      'Nicht direkt $M^* = M_j$ einsetzen! Ein Entscheider $M^*$ hält immer an, egal ob $0^j 1 \\in L_{\\text{diag}}$ oder nicht — erst die Hilfsmaschine $M\'$ übersetzt Verwerfen in Nicht-Halten.',
    ],
  },
  {
    id: 'tmram-orig-11',
    title: 'TM-Konfigurationsfolge auf Eingabe $w = 110$ ausführen',
    topic: 'TM-Konfigurationen & Übergänge',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Geben Sie zu der folgenden deterministischen 1-Band-Turingmaschine $M = (\\{q_0, q_1, \\bar{q}\\}, \\{0, 1\\}, \\{0, 1, B\\}, B, q_0, \\bar{q}, \\delta)$ die vollständige Folge aller erreichten **Konfigurationen** auf der Eingabe $w = 110$ an (in der Vorlesungsnotation $u q v$):',
    table: {
      headers: ['$\\delta$', '$0$', '$1$', '$B$'],
      rows: [
        ['$q_0$', '$(q_0, 0, R)$', '$(q_0, 1, R)$', '$(q_1, B, L)$'],
        ['$q_1$', '$(\\bar{q}, 0, R)$', '$(q_1, 1, L)$', '$(q_0, B, R)$'],
      ],
    },
    hints: [
      'Startkonfiguration ist $B q_0 110$ (bzw. $q_0 110$). Der Kopf liest immer das Zeichen unmittelbar *rechts* vom Zustandssymbol!',
    ],
    solutionSteps: [
      '**Schrittweise Auswertung:**\n1. Start: $B q_0 110$ (liest `1`, schreibt `1`, geht nach `R`, bleibt in $q_0$)\n2. $\\vdash 1 q_0 10$ (liest `1`, schreibt `1`, geht nach `R`)\n3. $\\vdash 11 q_0 0$ (liest `0`, schreibt `0`, geht nach `R`)\n4. $\\vdash 110 q_0 B$ (liest `B`, schreibt `B`, geht nach `L`, wechselt zu $q_1$)\n5. $\\vdash 11 q_1 0$ (liest `0`, schreibt `0`, geht nach `R`, wechselt zu $\\bar{q}$)\n6. $\\vdash 110 \\bar{q} B$ (Haltezustand $\\bar{q}$ erreicht $\\implies$ Termination).',
      '**Gesamte Konfigurationsfolge:**\n$$B q_0 110 \\;\\vdash\\; 1 q_0 10 \\;\\vdash\\; 11 q_0 0 \\;\\vdash\\; 110 q_0 B \\;\\vdash\\; 11 q_1 0 \\;\\vdash\\; 110 \\bar{q} B.$$',
    ],
    commonPitfalls: [
      'In der Konfigurationsnotation $u q v$ steht der Lese-/Schreibkopf immer auf dem **ersten Zeichen von $v$** (direkt rechts von $q$).',
    ],
  },
  {
    id: 'tmram-orig-12',
    title: 'Gödelnummer $\\langle M \\rangle$ berechnen & Kodierungen prüfen',
    topic: 'Gödelnummern (VL-02)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Gegeben sei die TM $M = (\\{q_1, q_2, q_3\\}, \\{0, 1\\}, \\{0, 1, B\\}, B, q_1, q_2, \\delta)$ mit Alphabet-Indizierung $X_1 = 0, X_2 = 1, X_3 = B$ und Richtungen $D_1 = L, D_2 = R, D_3 = N$:\n\n1. Bestimmen Sie die **Gödelnummer** $\\langle M \\rangle$ gemäß Vorlesung ($\\text{code}(t) = 0^i 1 0^j 1 0^k 1 0^\\ell 1 0^m$, $\\langle M \\rangle = 111 \\, \\text{code}(1) \\, 11 \\dots 11 \\, \\text{code}(s) \\, 111$).\n2. Prüfen Sie, welche der folgenden alternativen Kodierungen **eindeutig und präfixfrei** sind:\n   - (i) $\\text{code}(t) = 1^i 0 1^j 0 1^k 0 1^\\ell 0 1^m$, $\\langle M \\rangle = 000 \\, \\text{code}(1) \\, 00 \\dots 00 \\, \\text{code}(s) \\, 000$\n   - (ii) $\\text{code}(t) = \\text{bin}(i) 1 \\, \\text{bin}(j) 1 \\dots 1 \\, \\text{bin}(m)$, $\\langle M \\rangle = 111 \\, \\text{code}(1) \\, 11 \\dots 111$\n   - (iii) $\\text{code}(t) = 0^i 1 0^j 1 0^k 1 0^\\ell 1 0^m$, $\\langle M \\rangle = 11 \\, \\text{code}(1) \\, 1 \\, \\text{code}(2) \\, 1 \\dots 1 \\, \\text{code}(s) \\, 1$',
    table: {
      headers: ['$\\delta$', '$0\\;(X_1)$', '$1\\;(X_2)$', '$B\\;(X_3)$'],
      rows: [
        ['$q_1$', '$(q_3, 1, N)$', '$(q_1, 0, R)$', '$(q_2, B, L)$'],
        ['$q_3$', '$(q_1, 0, L)$', '$(q_3, 1, L)$', '$(q_1, B, R)$'],
      ],
    },
    hints: [
      'Bei (ii): Kann $\\text{bin}(i)$ selbst `1`, `11` oder `111` enthalten (z. B. $\\text{bin}(7) = 111$)?',
      'Bei (iii): Ist das Ende von $\\langle M \\rangle$ erkennbar, wenn danach ein Eingabewort $w$ folgt (Präfixfreiheit!)?',
    ],
    solutionSteps: [
      '**Teil 1 (6 Übergänge kodieren):**\n- $\\delta(q_1, 0) = (q_3, 1, N) \\mapsto 0 1 0 1 000 1 00 1 000$\n- $\\delta(q_1, 1) = (q_1, 0, R) \\mapsto 0 1 00 1 0 1 0 1 00$\n- $\\delta(q_1, B) = (q_2, B, L) \\mapsto 0 1 000 1 00 1 000 1 0$\n- $\\delta(q_3, 0) = (q_1, 0, L) \\mapsto 000 1 0 1 0 1 0 1 0$\n- $\\delta(q_3, 1) = (q_3, 1, L) \\mapsto 000 1 00 1 000 1 00 1 0$\n- $\\delta(q_3, B) = (q_1, B, R) \\mapsto 000 1 000 1 0 1 000 1 00$\nGesamt: $\\langle M \\rangle = 111 \\, \\text{code}(1) \\, 11 \\, \\text{code}(2) \\, 11 \\, \\text{code}(3) \\, 11 \\, \\text{code}(4) \\, 11 \\, \\text{code}(5) \\, 11 \\, \\text{code}(6) \\, 111$.',
      '**Teil 2 (Prüfung der Kodierungen):**\n- **(i) GÜLTIG:** Genau das komplementäre Rollenpaar (`0` als Trenner, `1` unär) — eindeutig dekodierbar und präfixfrei (`000` markiert Anfang und Ende).\n- **(ii) UNGÜLTIG:** In $\\text{bin}(i)$ kommen `1`, `11` und `111` vor (z. B. $i = 7 \\implies 111$), sodass Trennzeichen nicht von Ziffern unterscheidbar sind (weder eindeutig noch präfixfrei).\n- **(iii) UNGÜLTIG:** Nicht präfixfrei (und nicht eindeutig bei Konkatenation $\\langle M \\rangle w$): Ein einzelnes `1` am Ende ist nicht vom Trenner `1` zwischen Übergängen unterscheidbar — eine TM mit $s$ Übergängen ist Präfix einer TM mit $s+1$ Übergängen!',
    ],
    commonPitfalls: [
      'Wichtig für präfixfreie Gödelnummern: Man muss beim Lesen von $\\langle M \\rangle w$ von links eindeutig erkennen können, wo $\\langle M \\rangle$ endet und wo die Eingabe $w$ beginnt!',
    ],
  },
  {
    id: 'tmram-orig-13',
    title: 'Abzählbarkeit klassifizieren: Endlich, abzählbar oder überabzählbar?',
    topic: 'Abzählbarkeit & Überabzählbarkeit',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Klassifizieren Sie die folgenden Mengen als **endlich**, **abzählbar unendlich** oder **überabzählbar** und begründen Sie jeweils kurz Ihre Entscheidung:',
    table: {
      headers: ['Menge', 'Klassifikation (endlich / abz. unendl. / überabz.)'],
      rows: [
        ['1. DFAs mit Zustandsmenge $\\{1, \\dots, 100\\}$ über $\\{a, b\\}$', '?'],
        ['2. Univariate Polynome vom Grad $2$ mit Koeffizienten in $\\mathbb{Z}$', '?'],
        ['3. Reguläre Sprachen über $\\{a, b, c\\}$', '?'],
        ['4. Endliche Sprachen über $\\{a, b, c\\}$', '?'],
        ['5. Entscheidbare Sprachen über $\\{a\\}$', '?'],
        ['6. Unentscheidbare Sprachen über $\\{a\\}$', '?'],
        ['7. Alle Funktionen $f : \\mathbb{N} \\to \\mathbb{N}$', '?'],
      ],
    },
    hints: [
      'Achtung bei 6.: Auch über einem *unären* Alphabet $\\{a\\}$ ist $\\{a\\}^* \\cong \\mathbb{N}$ abzählbar unendlich — wie mächtig ist also $\\mathcal{P}(\\{a\\}^*)$?',
    ],
    solutionSteps: [
      '1. **Endlich:** Endliche Zustandsmenge ($100$) und endliches Alphabet ($2$) $\\implies$ nur endlich viele Übergangsfunktionen ($100^{200}$), Startzustände ($100$) und Endzustandsmengen ($2^{100}$).',
      '2. **Abzählbar unendlich:** Jedes Polynom $ax^2 + bx + c$ ($a \\neq 0$) entspricht einem Tripel $(a, b, c) \\in (\\mathbb{Z} \\setminus \\{0\\}) \\times \\mathbb{Z}^2$; ein endliches kartesisches Produkt abzählbarer Mengen ist abzählbar.',
      '3. **Abzählbar unendlich:** Jede reguläre Sprache wird von einem DFA (endliche Beschreibung über $\\{0, 1\\}^*$) erkannt $\\implies$ höchstens abzählbar; da alle $\\{a^k\\}$ ($k \\in \\mathbb{N}$) regulär sind, unendlich.',
      '4. **Abzählbar unendlich:** Jede endliche Sprache ist ein endliches Tupel über dem abzählbaren $\\{a, b, c\\}^*$, also in $\\bigcup_{k \\ge 0} (\\{a, b, c\\}^*)^k$ (abzählbare Vereinigung abzählbarer Mengen).',
      '5. **Abzählbar unendlich:** Höchstens so viele wie TMs (abzählbar), aber mind. alle $\\{a^k\\}$ (unendlich).',
      '6. **Überabzählbar:** $\\mathcal{P}(\\{a\\}^*) \\cong \\mathcal{P}(\\mathbb{N})$ ist überabzählbar. Entfernt man die nur abzählbar vielen entscheidbaren Sprachen, bleiben **überabzählbar** viele unentscheidbare Sprachen!',
      '7. **Überabzählbar:** Enthält alle charakteristischen Funktionen $\\mathbb{N} \\to \\{0, 1\\}$ (bijektiv zu $\\mathcal{P}(\\mathbb{N})$) $\\implies$ überabzählbar.',
    ],
    solutionTable: {
      headers: ['Menge', 'Klassifikation'],
      rows: [
        ['1. DFAs mit $Q = \\{1, \\dots, 100\\}$ über $\\{a, b\\}$', 'endlich'],
        ['2. Polynome Grad $2$ über $\\mathbb{Z}$', 'abzählbar unendlich'],
        ['3. Reguläre Sprachen über $\\{a, b, c\\}$', 'abzählbar unendlich'],
        ['4. Endliche Sprachen über $\\{a, b, c\\}$', 'abzählbar unendlich'],
        ['5. Entscheidbare Sprachen über $\\{a\\}$', 'abzählbar unendlich'],
        ['6. Unentscheidbare Sprachen über $\\{a\\}$', 'überabzählbar'],
        ['7. Alle Funktionen $f : \\mathbb{N} \\to \\mathbb{N}$', 'überabzählbar'],
      ],
    },
    commonPitfalls: [
      'Klassische Falle bei Punkt 6: Ein unäres Alphabet $\\{a\\}$ macht die Menge der Sprachen *nicht* abzählbar — $\\{a\\}^* = \\{\\varepsilon, a, aa, \\dots\\}$ ist bereits unendlich!',
    ],
  },
  {
    id: 'tmram-orig-14',
    title: 'Klassische Diagonalisierung: Diagonalsprache $D = \\{\\langle M_i \\rangle \\mid M_i \\text{ akz. } \\langle M_i \\rangle \\text{ nicht}\\}$',
    topic: 'Diagonalisierung (Standardbeweis)',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie durch **Diagonalisierung** (Skript Satz 2.8), dass die klassische Diagonalsprache\n\n$$D = \\{\\langle M_i \\rangle \\mid M_i \\text{ akzeptiert } \\langle M_i \\rangle \\text{ nicht}\\}$$\n\nnicht entscheidbar ist.',
    hints: [
      'Widerspruchsannahme: $M = M_j$ entscheidet $D$. Unterscheide die beiden Fälle $\\langle M_j \\rangle \\in D$ und $\\langle M_j \\rangle \\notin D$.',
    ],
    solutionSteps: [
      '**Widerspruchsannahme:** Angenommen, $D$ ist entscheidbar durch eine Turingmaschine $M$. Dann existiert ein Index $j \\in \\mathbb{N}$, sodass $M = M_j$ (und $L(M_j) = D$).',
      '**Fall 1 ($\\langle M_j \\rangle \\in D$):**\n$$\\langle M_j \\rangle \\in D \\;\\stackrel{\\text{Def. } D}{\\implies}\\; M_j \\text{ akzeptiert } \\langle M_j \\rangle \\text{ nicht} \\;\\stackrel{\\text{Def. } M_j}{\\implies}\\; \\langle M_j \\rangle \\notin L(M_j) = D \\quad \\text{(Widerspruch!)}$$',
      '**Fall 2 ($\\langle M_j \\rangle \\notin D$):**\nDa $\\langle M_j \\rangle$ eine gültige Gödelnummer ist, gilt:\n$$\\langle M_j \\rangle \\notin D \\;\\stackrel{\\text{Def. } D}{\\implies}\\; M_j \\text{ akzeptiert } \\langle M_j \\rangle \\;\\stackrel{\\text{Def. } M_j}{\\implies}\\; \\langle M_j \\rangle \\in L(M_j) = D \\quad \\text{(Widerspruch!)}$$',
      '**Fazit:** In beiden Fällen ergibt sich ein Widerspruch. Also ist $D$ nicht entscheidbar.',
    ],
    commonPitfalls: [
      'In Fall 2 unbedingt kurz festhalten, dass $\\langle M_j \\rangle$ die syntaktische Form einer gültigen Gödelnummer besitzt (sonst könnte $\\langle M_j \\rangle \\notin D$ allein wegen ungültiger Syntax gelten).',
    ],
  },
];
