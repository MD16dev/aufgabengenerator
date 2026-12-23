import { BukProofItem, BukProofCollectionMeta } from './types';

export const PCP_META: BukProofCollectionMeta = {
  typeId: 'buk_proof_pcp',
  title: 'Postsches Korrespondenzproblem (PCP) & CFG',
  shortTitle: 'PCP & Kontextfreie Grammatiken',
  description:
    'Entscheidbarkeit & rekursive Aufzählbarkeit von PCP-Varianten (binär, unär, Palindrom-PCP), PCP vs. EXPTIME sowie Reduktionen auf kontextfreie Grammatiken.',
  wikiSlug: 'buk-pcp-klassische-probleme',
};

export const PCP_TASKS: BukProofItem[] = [
  {
    id: 'pcp-orig-1',
    title: 'Zeigen oder widerlegen Sie: $\\text{PCP} \\in \\text{EXPTIME}$',
    topic: 'PCP vs. Komplexitätsklassen',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen oder widerlegen Sie:\n\n$$\\text{PCP} \\in \\text{EXPTIME}$$',
    hints: [
      'Sind alle Probleme in $\\text{EXPTIME}$ entscheidbar? Und was wissen wir über $\\text{PCP}$?',
    ],
    solutionSteps: [
      '**Behauptung:** Die Aussage ist **falsch** ($\\text{PCP} \\notin \\text{EXPTIME}$).',
      '**Beweis:** Alle Probleme in $\\text{EXPTIME}$ werden von einer deterministischen TM in Zeit $2^{p(|x|)}$ **entschieden**, sind also insbesondere entscheidbar. Da das Postsche Korrespondenzproblem laut Vorlesung **unentscheidbar** ist, gilt $\\text{PCP} \\notin \\text{EXPTIME}$.',
    ],
  },
  {
    id: 'pcp-orig-2',
    title: 'PCP ist rekursiv aufzählbar',
    topic: 'PCP & Semi-Entscheider',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie, dass das Postsche Korrespondenzproblem ($\\text{PCP}$) **rekursiv aufzählbar** (semi-entscheidbar) ist.',
    hints: [
      'Iteriere systematisch über alle Folgenlängen $n = 1, 2, 3, \\dots$ und alle $k^n$ nichtleeren Indexfolgen $(i_1, \\dots, i_n)$.',
    ],
    solutionSteps: [
      '**Semi-Entscheider $M_{\\text{PCP}}$:**\n1. Prüfe syntaktische Gültigkeit der Eingabe $K = \\{(x_1, y_1), \\dots, (x_k, y_k)\\}$ (sonst verwerfen).\n2. Für $n = 1, 2, 3, \\dots$: Teste alle $k^n$ Indexfolgen $(i_1, \\dots, i_n) \\in \\{1, \\dots, k\\}^n$. Gilt $x_{i_1}\\cdots x_{i_n} = y_{i_1}\\cdots y_{i_n}$, akzeptiere sofort.',
      '**Korrektheit:** Existiert eine Lösung der Länge $n^* \\ge 1$, wird sie nach endlich vielen Schritten gefunden. Existiert keine Lösung, akzeptiert $M_{\\text{PCP}}$ niemals. Also ist $\\text{PCP}$ semi-entscheidbar und damit rekursiv aufzählbar.',
    ],
  },
  {
    id: 'pcp-orig-3',
    title: 'Palindrom-PCP (PPCPP) ist unentscheidbar',
    topic: 'Reduktion von PCP',
    difficulty: 'Knifflig',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Das Problem **PPCPP** sei definiert wie das PCP, jedoch müssen zusätzlich die resultierenden Wörter **Palindrome** sein ($w = w^R$).\n\nZeigen oder widerlegen Sie: *Das PPCPP ist unentscheidbar.*',
    hints: [
      'Reduziere $\\text{PCP} \\le_m \\text{PPCPP}$ mit zwei neuen Trennsymbolen $\\#, \\star \\notin \\Sigma$: Definiere $\\hat{w} := a_1\\#a_2\\#\\dots a_r\\#$ und $\\tilde{w} := (\\hat{w})^R$ sowie Links-, Rechts- und Brücken-Dominos $B_i = \\binom{\\hat{x}_i \\star \\tilde{x}_i}{\\hat{y}_i \\star \\tilde{y}_i}$!',
    ],
    solutionSteps: [
      '**Behauptung:** $\\text{PPCPP}$ ist **unentscheidbar** ($\\text{PCP} \\le_m \\text{PPCPP}$).',
      '**Konstruktion aus $K = \\{(x_1, y_1), \\dots, (x_k, y_k)\\}$ über $\\Sigma$:** Mit neuen Zeichen $\\#, \\star \\notin \\Sigma$ definiere für $w = a_1\\dots a_r$: $\\hat{w} := a_1\\#\\dots a_r\\#$ und $\\tilde{w} := (\\hat{w})^R = \\#a_r\\#\\dots\\#a_1$. Erzeuge für jedes $i \\in \\{1, \\dots, k\\}$ drei Dominos:\n- $L_i := \\binom{\\hat{x}_i}{\\hat{y}_i}$, $R_i := \\binom{\\tilde{x}_i}{\\tilde{y}_i}$, $B_i := \\binom{\\hat{x}_i \\star \\tilde{x}_i}{\\hat{y}_i \\star \\tilde{y}_i}$.',
      '**Korrektheit ($\\Rightarrow$):** Eine Lösung $(i_1, \\dots, i_m)$ von $K$ liefert die Palindrom-Lösung $L_{i_1} \\dots L_{i_{m-1}} B_{i_m} R_{i_{m-1}} \\dots R_{i_1}$ mit Wort $\\hat{w} \\star (\\hat{w})^R$.',
      '**Korrektheit ($\\Leftarrow$):** Bei einer Palindrom-Lösung $W$ von $K\'$ (o. B. d. A. beginne $W$ mit einem Zeichen aus $\\Sigma$, sonst betrachte $W^R$) endet das maximale Präfix vor dem ersten $\\star$ bzw. $\\#\\#$ exakt am Ende einer nichtleeren Folge von $\\hat{x}$- bzw. $\\hat{y}$-Blöcken. Streichen aller $\\#$ liefert eine gültige PCP-Lösung von $K$.',
    ],
  },
  {
    id: 'pcp-orig-4a',
    title: 'Unäres PCP ($|\\Sigma| = 1$) ist entscheidbar',
    topic: 'PCP Alphabetgröße',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen oder widerlegen Sie: *Das Postsche Korrespondenzproblem über dem **unären Alphabet** $\\Sigma = \\{0\\}$ ist entscheidbar.*',
    hints: [
      'Betrachte für jedes Domino $\\binom{0^{a_i}}{0^{b_i}}$ die Längendifferenz $d_i := a_i - b_i$. Wann lässt sich eine Summe $0$ erreichen?',
    ],
    solutionSteps: [
      '**Behauptung:** Unäres PCP ist **entscheidbar**.',
      '**Charakterisierung:** Mit $d_i := a_i - b_i$ besitzt $K$ genau dann eine Lösung, wenn (1) ein $i$ mit $d_i = 0$ existiert **oder** (2) sowohl ein $i$ mit $d_i > 0$ als auch ein $j$ mit $d_j < 0$ existiert.\n- ($\\Leftarrow$) Bei $d_i = 0$ löst $(i)$. Bei $d_i > 0, d_j < 0$ lege $(-d_j)$-mal Domino $i$ und $d_i$-mal Domino $j$ $\\implies$ Längendifferenz $0$.\n- ($\\Rightarrow$) Haben alle Dominos dasselbe strikte Vorzeichen, bleibt eine Seite immer strikt länger.\nDiese Bedingung lässt sich in linearer Zeit prüfen.',
    ],
  },
  {
    id: 'pcp-orig-4b',
    title: 'Binäres PCP ($|\\Sigma| = 2$) ist unentscheidbar',
    topic: 'PCP Alphabetgröße',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Beweisen oder widerlegen Sie: *Das Postsche Korrespondenzproblem über dem **binären Alphabet** $\\Sigma = \\{0, 1\\}$ ist unentscheidbar.*',
    hints: [
      'Kodiere jedes Symbol eines beliebigen Alphabets $\\Sigma = \\{\\sigma_1, \\dots, \\sigma_m\\}$ präfixfrei über $\\{0, 1\\}$, z. B. durch $c(\\sigma_j) := 10^j 1$.',
    ],
    solutionSteps: [
      '**Behauptung:** Binäres PCP ist **unentscheidbar** (Reduktion vom allgemeinen PCP).',
      '**Konstruktion:** Ersetze in allen Dominos $(x_i, y_i)$ über $\\Sigma = \\{\\sigma_1, \\dots, \\sigma_m\\}$ jedes Zeichen $\\sigma_j$ durch die eindeutig dekodierbare Binärkodierung $c(\\sigma_j) := 10^j 1$.',
      '**Korrektheit:** Da $c$ ein injektiver Homomorphismus ist ($c(uv) = c(u)c(v)$ und $c(u) = c(v) \\iff u = v$, weil zwischen zwei Einsen die Nullen jedes Zeichen eindeutig kodieren), entsprechen Lösungen der ursprünglichen Instanz eins-zu-eins Lösungen der binären Instanz.',
    ],
    commonPitfalls: [
      'Eine naive Kodierung ohne eindeutige Grenzen (z. B. $\\text{bin}(j)$ ohne Trenner) bricht die Eindeutigkeit! Mit $c(\\sigma_j) = 10^j 1$ ist jedes Codewort klar durch zwei Einsen begrenzt.',
    ],
  },
  {
    id: 'pcp-orig-5',
    title: 'Reduktion $\\text{PCP} \\le_m L_{\\text{Palindrom}}$ für kontextfreie Grammatiken',
    topic: 'Entscheidungsprobleme für CFGs',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Betrachten Sie die Sprache\n\n$$L_{\\text{Palindrom}} = \\{\\langle G \\rangle \\mid G \\text{ ist kontextfrei und } \\exists w \\in L(G) : w = w^R\\}.$$\n\nZeigen Sie durch eine Reduktion $\\text{PCP} \\le_m L_{\\text{Palindrom}}$, dass $L_{\\text{Palindrom}}$ unentscheidbar ist.',
    hints: [
      'Baue die CFG $G_K$ mit Produktionen $S \\to x_i S y_i^R \\mid x_i \\# y_i^R$ (neues Trennsymbol $\\# \\notin \\Sigma$)!',
    ],
    solutionSteps: [
      '**Konstruktion:** Gegeben $K = \\{(x_1, y_1), \\dots, (x_k, y_k)\\}$ über $\\Sigma$. Mit neuem Trennsymbol $\\# \\notin \\Sigma$ definiere die CFG $G_K$ mit Startsymbol $S$ und Produktionen $S \\to x_i S y_i^R \\mid x_i \\# y_i^R$ für alle $i = 1, \\dots, k$.',
      '**Erzeugte Sprache:** $L(G_K) = \\{x_{i_1}\\cdots x_{i_n} \\# (y_{i_1}\\cdots y_{i_n})^R \\mid n \\ge 1\\}$.',
      '**Korrektheit:** Ein Wort $u \\# v^R \\in L(G_K)$ (mit $\\# \\notin \\Sigma$) ist genau dann ein Palindrom, wenn $u = v$ gilt, also genau dann, wenn $(i_1, \\dots, i_n)$ eine gültige nichtleere PCP-Lösung von $K$ ist.',
    ],
  },
  {
    id: 'pcp-orig-6a',
    title: 'Konkrete PCP-Instanz widerlegen ($K_1$)',
    topic: 'PCP-Instanzen',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Entscheiden und beweisen Sie, ob die folgende PCP-Instanz eine Lösung besitzt:\n\n$$K_1 = \\left\\{\\binom{a}{abb},\\; \\binom{ab}{b},\\; \\binom{ab}{ba},\\; \\binom{aba}{ba}\\right\\}$$',
    hints: [
      'Prüfe zuerst, welches Domino überhaupt als Start-Domino in Frage kommt, und verfolge den entstehenden Überhang!',
    ],
    solutionSteps: [
      '**Behauptung:** $K_1$ ist eine **NEIN-Instanz**.',
      '**Beweis:** Als erstes Domino kommt nur ein Paar in Frage, bei dem das obere Wort ein Präfix des unteren ist (oder umgekehrt). Bei den Dominos 2, 3 und 4 beginnt oben ein `a`, unten aber ein `b` — sie können nie am Anfang stehen. Einzig mögliches Start-Domino ist also Domino 1 ($a / abb$). Danach hat die untere Zeile den Überhang `bb`, sodass das nächste Domino oben mit `b` beginnen müsste. Da aber alle vier Dominos oben mit `a` beginnen, existiert keine Lösung.',
    ],
  },
  {
    id: 'pcp-orig-6b',
    title: 'Konkrete PCP-Instanz lösen ($K_2$)',
    topic: 'PCP-Instanzen',
    difficulty: 'Basis',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Entscheiden Sie, ob die folgende PCP-Instanz eine Lösung besitzt, und geben Sie ggf. eine konkrete Lösungsfolge an:\n\n$$K_2 = \\left\\{\\binom{a}{b},\\; \\binom{b}{aa},\\; \\binom{b}{ba},\\; \\binom{bb}{ba},\\; \\binom{aab}{b}\\right\\}$$',
    hints: [
      'Domino 3 (`b / ba`) und Domino 4 (`bb / ba`) starten oben und unten mit `b`! Probiere Startdomino 3 (Überhang unten: `a`) und schaue, welches Domino oben mit `a` startet!',
    ],
    solutionSteps: [
      '**Behauptung:** $K_2$ ist eine **JA-Instanz**.',
      '**Lösungsfolge:** $(3, 1, 2, 5)$:\n- **Oben:** $b \\cdot a \\cdot b \\cdot aab = \\text{babaab}$\n- **Unten:** $ba \\cdot b \\cdot aa \\cdot b = \\text{babaab}$\nDa beide Konkatenationen identisch sind und die Folge nichtleer ist, besitzt $K_2$ eine Lösung.',
    ],
    commonPitfalls: [
      'Achte beim Überprüfen darauf, die Dominos in exakt derselben Reihenfolge oben und unten zu konkatenieren.',
    ],
  },
  {
    id: 'pcp-orig-7',
    title: 'Rote & Schwarze Spielkarten: Unentscheidbarkeit via PCP',
    topic: 'Reduktion von PCP',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Gegeben ist ein endliches Set aus **roten** und **schwarzen** Spielkarten, die jeweils oben und unten ein nichtleeres Wort über $\\Sigma_K = \\{2, \\dots, 10, J, Q, K, A\\}$ tragen (Karten dürfen beliebig oft benutzt werden).\n\n**Frage:** Lassen sich rote Karten als eine Reihe und schwarze Karten als zweite Reihe (jeweils nichtleer) so aneinanderlegen, dass sowohl die oberen Wörter beider Reihen als auch die unteren Wörter beider Reihen übereinstimmen?\n\nBeweisen oder widerlegen Sie: *Dieses Spiel ist entscheidbar.*',
    codeBlock:
      'Beispiel einer gültigen Lösung (Rot oben/unten = Schwarz oben/unten):\nRot:     [KQJJ / 9JJ] [AAK / 2A3] [10JQKA / 777] [K / 9]        => oben: KQJJAAK10JQKAK | unten: 9JJ2A37779\nSchwarz: [KQ / 9JJ2] [JJAAK10 / A377] [JQKAK / 79]              => oben: KQJJAAK10JQKAK | unten: 9JJ2A37779',
    hints: [
      'Reduziere von **PCP**: Oben steht das kodierte Wort $u_i$ (rot) bzw. $v_i$ (schwarz), unten steht bei beiden der kodierte Index $i$ — so wird die gleiche Indexfolge erzwungen!',
    ],
    solutionSteps: [
      '**Behauptung:** Das Spiel ist **unentscheidbar** ($\\text{PCP} \\le_m \\text{KARTENSPIEL}$).',
      '**Konstruktion aus $K = \\{(u_1, v_1), \\dots, (u_m, v_m)\\}$:** Kodiere Buchstaben $a_\\ell$ präfixfrei als $A 2^\\ell A$ und Indizes $i$ als $K 3^i K$. Erzeuge für jedes Domino $i$:\n- eine **rote Karte** mit oben $\\text{code}(u_i)$ und unten $\\text{code}(i)$,\n- eine **schwarze Karte** mit oben $\\text{code}(v_i)$ und unten $\\text{code}(i)$.\nDie Konstruktion ist offensichtlich berechenbar.',
      '**Korrektheit:**\n- **($\\Rightarrow$):** Eine PCP-Lösung $(i_1, \\dots, i_n)$ liefert die roten Karten $i_1, \\dots, i_n$ und die schwarzen Karten $i_1, \\dots, i_n$; oben entsteht $\\text{code}(u_{i_1}\\cdots u_{i_n}) = \\text{code}(v_{i_1}\\cdots v_{i_n})$ und unten jeweils $\\text{code}(i_1)\\cdots\\text{code}(i_n)$.\n- **($\\Leftarrow$):** Bei einer gültigen Lösung erzwingt die Übereinstimmung der unteren Reihen wegen der eindeutigen Dekodierbarkeit von $K 3^i K$ exakt dieselbe nichtleere Indexfolge $(i_1, \\dots, i_n)$ bei Rot und Schwarz; die Übereinstimmung der oberen Reihen liefert wegen der Injektivität von $\\text{code}$ dann $u_{i_1}\\cdots u_{i_n} = v_{i_1}\\cdots v_{i_n}$.',
    ],
    commonPitfalls: [
      'Ohne die Index-Kodierung in der unteren Zeile könnten die rote und schwarze Reihe unterschiedliche Anzahlen oder Indizes von Karten verwenden!',
    ],
  },
  {
    id: 'pcp-orig-8',
    title: 'Schnittproblem kontextfreier Grammatiken ($L(G_1) \\cap L(G_2) \\neq \\emptyset$)',
    topic: 'Entscheidungsprobleme für CFGs',
    difficulty: 'Klausur',
    sourceKind: 'original',
    sourceLabel: 'Originalaufgabe',
    statement:
      'Zeigen Sie mittels Reduktion $\\text{PCP} \\le_m L_{\\cap\\text{CFG}}$, dass das Schnittproblem für kontextfreie Grammatiken\n\n$$L_{\\cap\\text{CFG}} = \\{\\langle G_1, G_2 \\rangle \\mid G_1, G_2 \\text{ sind CFGs mit } L(G_1) \\cap L(G_2) \\neq \\emptyset\\}$$\n\nunentscheidbar ist.',
    hints: [
      'Führe neue Index-Symbole $a_1, \\dots, a_k \\notin \\Sigma$ ein und definiere $S_1 \\to x_i S_1 a_i \\mid x_i a_i$ sowie $S_2 \\to y_i S_2 a_i \\mid y_i a_i$.',
    ],
    solutionSteps: [
      '**Konstruktion:** Mit neuen Symbolen $a_1, \\dots, a_k \\notin \\Sigma$ bilde $G_1$ ($S_1 \\to x_i S_1 a_i \\mid x_i a_i$) und $G_2$ ($S_2 \\to y_i S_2 a_i \\mid y_i a_i$).',
      '**Korrektheit:** Ein Wort liegt genau dann in $L(G_1) \\cap L(G_2)$, wenn der Index-Suffix $a_{i_n}\\cdots a_{i_1}$ (also die nichtleere Indexfolge) UND der Wort-Präfix $x_{i_1}\\cdots x_{i_n} = y_{i_1}\\cdots y_{i_n}$ übereinstimmen — genau dann, wenn $K \\in \\text{PCP}$.',
    ],
  },
  {
    id: 'pcp-gen-1',
    title: 'Längenbeschränktes $m$-PCP ist entscheidbar und liegt in NP',
    topic: 'Entscheidbare PCP-Varianten',
    difficulty: 'Basis',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Gegeben eine PCP-Instanz $K = \\{(x_1, y_1), \\dots, (x_k, y_k)\\}$ und eine **unär kodierte** Zahl $m \\in \\mathbb{N}$. Frage: Gibt es eine nichtleere Indexfolge $(i_1, \\dots, i_r)$ mit $1 \\le r \\le m$ und $x_{i_1}\\cdots x_{i_r} = y_{i_1}\\cdots y_{i_r}$?\n\nZeigen Sie, dass dieses Problem **entscheidbar** ist und in **NP** liegt.',
    hints: [
      'Es gibt nur $\\sum_{r=1}^m k^r$ (endlich viele) Folgen $\\implies$ entscheidbar. Da $m$ unär kodiert ist, ist die Indexfolge $(i_1, \\dots, i_r)$ ein polynomielles Zertifikat!',
    ],
    solutionSteps: [
      '**Entscheidbarkeit:** Teste erschöpfend alle endlich vielen Indexfolgen der Länge $1 \\le r \\le m$.',
      '**NP-Mitgliedschaft:** Zertifikat ist $(i_1, \\dots, i_r)$ mit $1 \\le r \\le m$. Da $m$ unär kodiert ist ($m \\le |I|$), hat das Zertifikat Länge $\\mathcal{O}(m \\log k)$ (polynomiell). Der Verifizierer konkateniert $x_{i_1}\\cdots x_{i_r}$ und $y_{i_1}\\cdots y_{i_r}$ (Länge $\\le |I|^2$) und prüft Gleichheit in polynomieller Zeit.',
    ],
  },
  {
    id: 'pcp-gen-2',
    title: 'Ambiguitätsproblem für kontextfreie Grammatiken ist unentscheidbar',
    topic: 'Entscheidungsprobleme für CFGs',
    difficulty: 'Klausur',
    sourceKind: 'generated',
    sourceLabel: 'Neu generiert',
    statement:
      'Eine kontextfreie Grammatik $G$ heißt **mehrdeutig (ambig)**, wenn es ein Wort $w \\in L(G)$ mit mindestens zwei verschiedenen Ableitungsbäumen gibt. Zeigen Sie mittels Reduktion von $\\text{PCP}$, dass\n\n$$L_{\\text{ambig}} = \\{\\langle G \\rangle \\mid G \\text{ ist eine mehrdeutige kontextfreie Grammatik}\\}$$\n\nunentscheidbar ist.',
    hints: [
      'Vereinige die beiden eindeutigen Grammatiken $G_1$ und $G_2$ aus dem CFG-Schnittproblem unter einem neuen Startsymbol $S \\to S_1 \\mid S_2$!',
    ],
    solutionSteps: [
      '**Konstruktion:** Erzeuge $G_K$ mit $S \\to S_1 \\mid S_2$, $S_1 \\to x_i S_1 a_i \\mid x_i a_i$ und $S_2 \\to y_i S_2 a_i \\mid y_i a_i$.',
      '**Korrektheit:** Da der Index-Suffix $a_{i_n}\\cdots a_{i_1}$ jede Ableitung innerhalb von $S_1$ bzw. $S_2$ eindeutig festlegt, sind $S_1$ und $S_2$ jeweils eindeutig. Daher ist $G_K$ genau dann mehrdeutig, wenn ein Wort sowohl aus $S_1$ als auch aus $S_2$ ableitbar ist — also genau dann, wenn $K$ eine PCP-Lösung besitzt.',
    ],
  },
];
