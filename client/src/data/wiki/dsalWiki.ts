import type { WikiArticle } from './types';

export const DSAL_WIKI_ARTICLES: WikiArticle[] = [
  {
    slug: 'dsal-baeume-bst-avl-rb-btree',
    title: 'Suchbäume: BST, AVL, Rot-Schwarz-Baum & B-Baum',
    moduleId: 'algo_struct',
    category: 'baeume',
    categoryLabel: 'Bäume',
    summary:
      'Binäre Suchbäume ermöglichen Suche, Einfügen und Löschen in $O(h)$. Damit die Höhe $h$ garantiert $O(\\log n)$ bleibt, balancieren **AVL-Bäume**, **Rot-Schwarz-Bäume** und **B-Bäume** sich nach jeder Änderung selbst.',
    tags: ['BST', 'AVL', 'Rotation', 'Rot-Schwarz-Baum', 'B-Baum', 'Balancefaktor'],
    infobox: [
      { label: 'Modul', value: 'DSAL' },
      { label: 'AVL-Bedingung', value: '$|h(L) - h(R)| \\le 1$' },
      { label: 'Rot-Schwarz', value: 'Wurzel schwarz, kein Rot-Rot, gleiche Schwarzhöhe' },
      { label: 'B-Baum (Grad $t$)', value: '$t-1 \\le \\text{Keys} \\le 2t-1$ (außer Wurzel)' },
    ],
    sections: [
      {
        heading: 'AVL-Bäume & Rotationen',
        body: [
          'Der Balancefaktor eines Knotens ist $\\text{bf} = h(\\text{links}) - h(\\text{rechts}) \\in \\{-1, 0, +1\\}$. Entsteht $\\pm 2$, wird rotiert: **einfache Rotation** (Rechts- oder Linksrotation) bei außenlastigem Ungleichgewicht, **Doppelrotation** (Links-Rechts bzw. Rechts-Links) bei innenlastigem Ungleichgewicht.',
        ],
        diagram: 'avl_rotations',
        diagramCaption: 'Einfache Rechtsrotation im AVL-Baum bei linkslastigem Ungleichgewicht (bf = +2).',
      },
      {
        heading: 'Rot-Schwarz-Bäume & B-Bäume',
        body: [
          '**Rot-Schwarz-Baum**: Neue Knoten werden **rot** eingefügt. Ein Rot-Rot-Konflikt wird je nach Farbe des Onkels durch **Umfärben** (Onkel rot) oder **Rotation + Umfärben** (Onkel schwarz) behoben; die Wurzel bleibt immer schwarz.',
          '**B-Baum (Mindestgrad $t$)**: Alle Blätter liegen auf derselben Tiefe. Ist ein Knoten voll ($2t-1$ Schlüssel), wird er beim Einfügen in der Mitte geteilt (**Split**), und der mittlere Schlüssel wandert eine Ebene nach oben.',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Löschen eines Knotens mit 2 Kindern im BST',
      steps: [
        'Suche den **Inorder-Nachfolger** (kleinster Knoten im rechten Teilbaum) oder Inorder-Vorgänger.',
        'Ersetze den Schlüssel des zu löschenden Knotens durch diesen Nachfolger und lösche den Nachfolger (der höchstens 1 Kind hat).',
      ],
    },
    examTips: [
      'Achte beim AVL-Löschen darauf, dass im Gegensatz zum Einfügen **mehrere Rotationen** auf dem Weg bis zur Wurzel nötig sein können!',
    ],
    relatedSlugs: ['dsal-sortieren', 'dsal-hashing'],
    practiceTasks: [
      { moduleId: 'algo_struct', taskId: 'dsal_bst_insert', label: 'BST Einfügen üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_avl_insert', label: 'AVL-Baum üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_rb_insert', label: 'Rot-Schwarz-Baum üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_btree_insert', label: 'B-Baum üben' },
    ],
  },
  {
    slug: 'dsal-sortieren',
    title: 'Sortierverfahren (Vergleichsbasiert & Linearzeit)',
    moduleId: 'algo_struct',
    category: 'sortieren',
    categoryLabel: 'Sortierverfahren',
    summary:
      'Vergleichsbasierte Sortierverfahren haben eine untere Schranke von $\\Omega(n \\log n)$ (z.B. **Mergesort**, **Heapsort**, **Quicksort**). Mit Zusatzannahmen über den Wertebereich erreichen **Countingsort** und **Bucketsort** sogar Linearzeit.',
    tags: ['Bubblesort', 'Insertionsort', 'Selectionsort', 'Quicksort', 'Mergesort', 'Heapsort', 'Countingsort'],
    infobox: [
      { label: 'Modul', value: 'DSAL' },
      { label: 'Elementar ($O(n^2)$)', value: 'Bubble, Insertion, Selection' },
      { label: 'Effizient ($O(n\\log n)$)', value: 'Merge, Heap, Quick (avg)' },
      { label: 'Linearzeit', value: 'Counting $O(n+k)$, Bucket $O(n)$ avg' },
    ],
    sections: [
      {
        heading: 'Laufzeiten & Stabilität im Überblick',
        body: [
          '**Insertionsort** ($O(n^2)$ worst, $O(n)$ best, stabil, in-place) eignet sich für fast sortierte Arrays. **Mergesort** ist immer $O(n\\log n)$ und stabil, benötigt aber $O(n)$ Zusatzspeicher.',
          '**Quicksort** (Divide & Conquer per Pivot-Partitionierung) hat $O(n\\log n)$ im Mittel, aber $O(n^2)$ im Worst Case (z.B. bereits sortiert bei schlechter Pivotwahl). **Heapsort** garantiert $O(n\\log n)$ in-place über einen Max-Heap, ist aber nicht stabil.',
        ],
        table: {
          headers: ['Verfahren', 'Best', 'Average', 'Worst', 'In-Place', 'Stabil'],
          rows: [
            ['Bubblesort', '$O(n)$', '$O(n^2)$', '$O(n^2)$', 'Ja', 'Ja'],
            ['Insertionsort', '$O(n)$', '$O(n^2)$', '$O(n^2)$', 'Ja', 'Ja'],
            ['Selectionsort', '$O(n^2)$', '$O(n^2)$', '$O(n^2)$', 'Ja', 'Nein'],
            ['Quicksort', '$O(n\\log n)$', '$O(n\\log n)$', '$O(n^2)$', 'Ja', 'Nein'],
            ['Mergesort', '$O(n\\log n)$', '$O(n\\log n)$', '$O(n\\log n)$', 'Nein ($O(n)$)', 'Ja'],
            ['Heapsort', '$O(n\\log n)$', '$O(n\\log n)$', '$O(n\\log n)$', 'Ja', 'Nein'],
            ['Countingsort', '$O(n+k)$', '$O(n+k)$', '$O(n+k)$', 'Nein', 'Ja'],
          ],
        },
      },
    ],
    example: {
      title: 'Beispiel: Countingsort auf $[3, 1, 2, 1]$ ($k = 3$)',
      steps: [
        'Häufigkeiten zählen: $C = [0, 2, 1, 1]$ (für Werte $0, 1, 2, 3$).',
        'Präfixsummen bilden: $C = [0, 2, 3, 4]$ (Ziel-Endposition jedes Werts).',
        'Rückwärts durch das Eingabe-Array iterieren (erhält Stabilität) $\\Rightarrow [1, 1, 2, 3]$.',
      ],
    },
    examTips: [
      'Merke für Stabilität: **Insertion, Bubble, Merge, Counting** sind stabil; **Selection, Quick, Heap** sind in der Standardvariante **nicht** stabil.',
    ],
    relatedSlugs: ['dsal-baeume-bst-avl-rb-btree', 'dsal-hashing'],
    practiceTasks: [
      { moduleId: 'algo_struct', taskId: 'dsal_sort_quick', label: 'Quicksort üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_sort_merge', label: 'Mergesort üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_sort_heap', label: 'Heapsort üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_sort_counting', label: 'Countingsort üben' },
    ],
  },
  {
    slug: 'dsal-graphenalgorithmen',
    title: 'Graphenalgorithmen: Traversierung, Kürzeste Wege & MST',
    moduleId: 'algo_struct',
    category: 'graphen',
    categoryLabel: 'Graphenalgorithmen',
    summary:
      'Graphenalgorithmen lösen Kernprobleme auf Netzwerken: Erreichbarkeit (**BFS/DFS**, **Kosaraju**), kürzeste Wege (**Dijkstra**, **Bellman-Ford**, **Floyd-Warshall**) und minimale Spannbäume (**Prim**, **Kruskal** mit **Union-Find**).',
    tags: ['BFS', 'DFS', 'Dijkstra', 'Bellman-Ford', 'Floyd-Warshall', 'Prim', 'Kruskal', 'Kosaraju'],
    infobox: [
      { label: 'Modul', value: 'DSAL' },
      { label: 'BFS / DFS', value: '$O(|V| + |E|)$' },
      { label: 'Dijkstra', value: '$O((|V|+|E|)\\log|V|)$, nur $w \\ge 0$' },
      { label: 'Bellman-Ford', value: '$O(|V|\\cdot|E|)$, auch $w < 0$' },
    ],
    sections: [
      {
        heading: 'Kürzeste Wege',
        body: [
          '**Dijkstra** (Greedy mit Priority Queue) setzt **nicht-negative Kantengewichte** voraus. **Bellman-Ford** relaxiert alle Kanten $|V|-1$ mal, erlaubt negative Gewichte und erkennt negative Zyklen. **Floyd-Warshall** ($O(|V|^3)$) berechnet mittels DP alle paarweisen kürzesten Distanzen.',
        ],
      },
      {
        heading: 'Minimaler Spannbaum (MST) & Starke Zusammenhangskomponenten',
        body: [
          '**Prim** lässt einen Baum schrittweise um die leichteste ausgehende Kante wachsen; **Kruskal** sortiert alle Kanten nach Gewicht und prüft Zyklenfreiheit per **Union-Find**. **Kosaraju-Sharir** findet starke Zusammenhangskomponenten (SCCs) durch zwei DFS-Durchläufe (Originalgraph + transponierter Graph).',
        ],
      },
    ],
    example: {
      title: 'Wann welcher Kürzeste-Wege-Algorithmus?',
      steps: [
        'Ungewichteter Graph $\\Rightarrow$ **BFS** ($O(|V|+|E|)$).',
        'Gewichtet mit $w \\ge 0$ $\\Rightarrow$ **Dijkstra**.',
        'Negative Kantengewichte vorhanden $\\Rightarrow$ **Bellman-Ford** (oder **Floyd-Warshall** für All-Pairs).',
      ],
    },
    examTips: [
      'Achtung: Dijkstra funktioniert bei **negativen Kanten** nicht garantiert, weil einmal fixierte Knoten nie wieder aktualisiert werden!',
    ],
    relatedSlugs: ['routing-dv-linkstate', 'dsal-optimierung'],
    practiceTasks: [
      { moduleId: 'algo_struct', taskId: 'dsal_graph_dijkstra', label: 'Dijkstra üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_graph_bellmanford', label: 'Bellman-Ford üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_graph_prim', label: 'Prim (MST) üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_graph_kruskal', label: 'Kruskal (MST) üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_graph_floydwarshall', label: 'Floyd-Warshall üben' },
    ],
  },
  {
    slug: 'dsal-hashing',
    title: 'Hashing: Hashfunktionen & Kollisionsauflösung',
    moduleId: 'algo_struct',
    category: 'hashing',
    categoryLabel: 'Hashverfahren',
    summary:
      '**Hashtabellen** erreichen im Mittel $O(1)$ für Einfügen und Suchen. Kollisionen ($h(k_1) = h(k_2)$) werden entweder durch **Verkettung** oder durch **offene Adressierung** (lineare / quadratische Sondierung) gelöst.',
    tags: ['Hashing', 'Divisionsmethode', 'Multiplikationsmethode', 'Sondierung', 'Verkettung'],
    infobox: [
      { label: 'Modul', value: 'DSAL' },
      { label: 'Division', value: '$h(k) = k \\bmod m$' },
      { label: 'Multiplikation', value: '$h(k) = \\lfloor m \\cdot \\operatorname{frac}(c \\cdot k) \\rfloor$' },
      { label: 'Quadratisch', value: '$(h(k) + c_1 i + c_2 i^2) \\bmod m$' },
    ],
    sections: [
      {
        heading: 'Verkettung vs. Offene Adressierung',
        body: [
          'Bei **Verkettung (Chaining)** speichert jeder Slot eine Liste aller kollidierenden Schlüssel. Bei **offener Adressierung** sucht man ab $i = 0, 1, 2, \\dots$ den nächsten freien Slot in der Tabelle selbst: **linear** $(h(k) + i) \\bmod m$ (primäre Häufung) oder **quadratisch** $(h(k) + c_1 i + c_2 i^2) \\bmod m$ (oft $m$ prim).',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Division + lineare Sondierung ($m = 7$)',
      steps: [
        'Füge $10$: $10 \\bmod 7 = 3 \\Rightarrow$ Slot 3.',
        'Füge $17$: $17 \\bmod 7 = 3$ (belegt!) $\\Rightarrow i=1: (3+1)\\bmod 7 = 4$ (frei) $\\Rightarrow$ Slot 4.',
      ],
    },
    examTips: [
      'Bei der Multiplikationsmethode bezeichnet $\\operatorname{frac}(x) = x - \\lfloor x \\rfloor$ den Nachkommaanteil (immer in $[0, 1)$).',
    ],
    relatedSlugs: ['dsal-baeume-bst-avl-rb-btree'],
    practiceTasks: [
      { moduleId: 'algo_struct', taskId: 'dsal_hash_div_open', label: 'Division + Verkettung üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_hash_div_linear', label: 'Lineare Sondierung üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_hash_div_quadratic', label: 'Quadratische Sondierung üben' },
    ],
  },
  {
    slug: 'dsal-optimierung',
    title: 'Dynamische Programmierung (Rucksack, LCS) & Simplex',
    moduleId: 'algo_struct',
    category: 'optimierung',
    categoryLabel: 'Optimierung',
    summary:
      '**Dynamische Programmierung (DP)** löst Optimierungsprobleme mit optimaler Teilstruktur und überlappenden Teilproblemen tabellarisch. **Lineare Programme (LP)** werden mit dem **Simplex-Algorithmus** gelöst.',
    tags: ['DP', 'Rucksackproblem', 'Knapsack', 'LCS', 'Simplex', 'Lineare Optimierung'],
    infobox: [
      { label: 'Modul', value: 'DSAL' },
      { label: '0/1-Rucksack', value: '$O(n \\cdot W)$ (pseudopolynomial)' },
      { label: 'LCS', value: '$O(m \\cdot n)$' },
      { label: 'Simplex', value: 'Pivotspalte + Min-Quotienten-Test' },
    ],
    sections: [
      {
        heading: '0/1-Rucksackproblem & LCS',
        body: [
          'Beim **0/1-Rucksackproblem** gilt: $dp[i][w] = \\max(dp[i-1][w],\\; v_i + dp[i-1][w - w_i])$ für $w \\ge w_i$.',
          'Bei **LCS** (Längste gemeinsame Teilfolge) gilt bei gleichen Zeichen $dp[i][j] = 1 + dp[i-1][j-1]$, sonst $\\max(dp[i-1][j],\\, dp[i][j-1])$.',
        ],
      },
      {
        heading: 'Simplex-Algorithmus',
        body: [
          'Nebenbedingungen $\\le$ werden durch **Schlupfvariablen** in Gleichungen überführt. In jeder Iteration wählt man als **Eingangsvariable** die Spalte mit den größten positiven reduzierten Kosten und als **Ausgangsvariable** die Zeile mit dem kleinsten Quotienten $b_i / a_{ij}$ ($a_{ij} > 0$), und führt einen Gauß-Jordan-Pivotschritt aus.',
        ],
      },
    ],
    example: {
      title: 'Abbruchkriterium beim Simplex',
      steps: [
        'Sind alle reduzierten Kosten $\\le 0$, ist die aktuelle Basislösung **optimal**.',
        'Gibt es in der Pivotspalte keinen Eintrag $a_{ij} > 0$, ist das LP **unbeschränkt**.',
      ],
    },
    examTips: [
      'Achte beim Minimum-Quotienten-Test darauf, nur Zeilen mit **strikt positivem** $a_{ij} > 0$ zu betrachten!',
    ],
    relatedSlugs: ['dsal-graphenalgorithmen'],
    practiceTasks: [
      { moduleId: 'algo_struct', taskId: 'dsal_opt_knapsack', label: 'Rucksackproblem (DP) üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_opt_lcs', label: 'LCS (DP) üben' },
      { moduleId: 'algo_struct', taskId: 'dsal_opt_simplex', label: 'Simplex-Algorithmus üben' },
    ],
  },
];
