import type { WikiArticle } from './types';

export const LIN_ALG_WIKI_ARTICLES: WikiArticle[] = [
  {
    slug: 'la-determinanten-sarrus',
    title: 'Determinanten (2×2, Sarrus & Parameter über F_p)',
    moduleId: 'lin_alg',
    category: 'grundlagen',
    categoryLabel: 'Grundlagen & Matrizen',
    summary:
      'Die **Determinante** $\\det(A)$ ordnet jeder quadratischen Matrix einen Skalar zu und entscheidet u.a., ob $A$ **invertierbar** ist ($\\det(A) \\neq 0$). Für $2\\times 2$- und $3\\times 3$-Matrizen gibt es direkte geschlossene Formeln.',
    tags: ['Determinante', 'Sarrus', 'Invertierbarkeit', 'F_p', 'Parameter'],
    infobox: [
      { label: 'Modul', value: 'Lineare Algebra' },
      { label: '2×2-Formel', value: '$\\det\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix} = ad - bc$' },
      { label: 'Invertierbar', value: '$A \\in GL_n(K) \\iff \\det(A) \\neq 0$' },
      { label: 'Multiplikativ', value: '$\\det(AB) = \\det(A)\\det(B)$' },
    ],
    sections: [
      {
        heading: 'Regel von Sarrus (nur für 3×3!)',
        body: [
          'Für eine $3\\times 3$-Matrix addiert man die Produkte der drei Hauptdiagonalen und subtrahiert die Produkte der drei Nebendiagonalen:',
          '$$\\det(A) = a_{11}a_{22}a_{33} + a_{12}a_{23}a_{31} + a_{13}a_{21}a_{32} - a_{13}a_{22}a_{31} - a_{11}a_{23}a_{32} - a_{12}a_{21}a_{33}$$',
        ],
      },
      {
        heading: 'Determinanten mit Parameter über endlichen Körpern $\\mathbb{F}_p$',
        body: [
          'Enthält $A$ einen Parameter $a$, wird $\\det(A)$ ein Polynom in $a$. Über $\\mathbb{F}_p$ werden alle Koeffizienten anschließend **modulo $p$** reduziert (in $\\{0, 1, \\dots, p-1\\}$). Die Matrix ist genau für jene $a \\in \\mathbb{F}_p$ invertierbar, für die $\\det(A) \\not\\equiv 0 \\pmod p$.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: 2×2-Determinante über $\\mathbb{F}_5$',
      steps: [
        'Gegeben $A = \\begin{pmatrix} 2 & 3 \\\\ 4 & 1 \\end{pmatrix}$ über $\\mathbb{F}_5$.',
        '$\\det(A) = 2 \\cdot 1 - 3 \\cdot 4 = 2 - 12 = -10 \\equiv 0 \\pmod 5$.',
        'Da $\\det(A) = 0$ in $\\mathbb{F}_5$, ist $A$ über $\\mathbb{F}_5$ **nicht** invertierbar.',
      ],
    },
    examTips: [
      'Die Regel von Sarrus gilt **ausschließlich** für $3\\times 3$-Matrizen — ab $4\\times 4$ nutzt man Laplace-Entwicklung oder Gauß-Elimination!',
      'Zeilentausch dreht das Vorzeichen von $\\det(A)$ um; das Addieren eines Vielfachen einer Zeile zu einer anderen ändert $\\det(A)$ nicht.',
    ],
    relatedSlugs: ['la-matrizen-inversion-fp', 'la-eigenwerte-diagonalisierbarkeit'],
    practiceTasks: [
      { moduleId: 'lin_alg', taskId: 'lin_alg_det', label: '2×2 Determinante üben' },
      { moduleId: 'lin_alg', taskId: 'lin_alg_det3x3', label: '3×3 Sarrus üben' },
      { moduleId: 'lin_alg', taskId: 'calc_param_determinant_finite_field', label: 'Determinante mit Parameter (F_p)' },
    ],
  },
  {
    slug: 'la-matrizen-inversion-fp',
    title: 'Matrizenmultiplikation, Gauß-Jordan & Inversion über F_p',
    moduleId: 'lin_alg',
    category: 'grundlagen',
    categoryLabel: 'Grundlagen & Matrizen',
    summary:
      'Über einem endlichen Körper $\\mathbb{F}_p$ ($p$ prim) funktioniert das **Gauß-Jordan-Verfahren** wie über $\\mathbb{R}$ — nur wird jede Division durch $x \\neq 0$ durch Multiplikation mit dem **modularen Inversen** $x^{-1} \\bmod p$ ersetzt.',
    tags: ['Matrizenmultiplikation', 'Gauß-Jordan', 'Inversion', 'F_p', 'Rang', 'Kern', 'Urbild'],
    infobox: [
      { label: 'Modul', value: 'Lineare Algebra' },
      { label: 'Dimension', value: '$(n\\times m) \\cdot (m\\times k) = (n\\times k)$' },
      { label: 'Inversion', value: '$(A \\mid I) \\leadsto (I \\mid A^{-1})$' },
      { label: 'Lösungsanzahl', value: '$p^{\\dim(\\ker A)} = p^{n - \\operatorname{rg}(A)}$' },
    ],
    sections: [
      {
        heading: 'Matrizenmultiplikation',
        body: [
          'Das Produkt $C = A \\cdot B$ ist genau dann definiert, wenn die Spaltenzahl von $A$ gleich der Zeilenzahl von $B$ ist. Eintrag $c_{ij}$ ist das Skalarprodukt aus Zeile $i$ von $A$ und Spalte $j$ von $B$: $c_{ij} = \\sum_l a_{il} b_{lj}$.',
        ],
      },
      {
        heading: 'Inversion & lineare Gleichungssysteme über $\\mathbb{F}_p$',
        body: [
          'Für $A^{-1}$ formt man $(A \\mid I)$ per elementaren Zeilenumformungen modulo $p$ zu $(I \\mid A^{-1})$ um. Um ein Pivotelement $x$ auf $1$ zu normieren, multipliziert man die Zeile mit $x^{-1} \\bmod p$ (z.B. in $\\mathbb{F}_5$: $2^{-1}=3$, $3^{-1}=2$, $4^{-1}=4$).',
          'Ein lösbares LGS $Ax = b$ über $\\mathbb{F}_p^n$ hat genau $p^{n - \\operatorname{rg}(A)}$ Lösungen.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: Modulares Inverses in $\\mathbb{F}_7$',
      steps: [
        'Gesucht ist $3^{-1} \\bmod 7$: Wir suchen $y \\in \\{1,\\dots,6\\}$ mit $3y \\equiv 1 \\pmod 7$.',
        'Probe: $3 \\cdot 5 = 15 = 2 \\cdot 7 + 1 \\equiv 1 \\pmod 7 \\Rightarrow 3^{-1} = 5$.',
      ],
    },
    examTips: [
      'Achtung: Matrizenmultiplikation ist im Allgemeinen **nicht kommutativ** ($AB \\neq BA$).',
      'Immer am Ende kurz die Probe $A \\cdot A^{-1} \\equiv I \\pmod p$ (oder $Ax \\equiv b$) machen!',
    ],
    relatedSlugs: ['la-determinanten-sarrus', 'la-endliche-koerper-kombinatorik'],
    practiceTasks: [
      { moduleId: 'lin_alg', taskId: 'lin_alg_matmul', label: 'Matrizenmultiplikation üben' },
      { moduleId: 'lin_alg', taskId: 'calc_matrix_inverse_field', label: 'Matrizeninversion (F_p) üben' },
      { moduleId: 'lin_alg', taskId: 'calc_preimage_field', label: 'Urbild bestimmen (F_p)' },
      { moduleId: 'lin_alg', taskId: 'calc_param_matrix_rank', label: 'Rang mit Parameter (F_p)' },
    ],
  },
  {
    slug: 'la-endliche-koerper-kombinatorik',
    title: 'Kombinatorik über endlichen Körpern (GL_n, RREF, Symmetrische Matrizen)',
    moduleId: 'lin_alg',
    category: 'koerper',
    categoryLabel: 'Endliche Körper',
    summary:
      'Über einem endlichen Körper $\\mathbb{F}_q$ haben Vektorräume und Matrixgruppen **endliche Kardinalitäten**, die sich exakt mit Produktformeln und Gaußschen Binomialkoeffizienten berechnen lassen.',
    tags: ['GL_n', 'F_q', 'Kardinalität', 'RREF', 'Symmetrische Matrizen', 'Kombinatorik'],
    infobox: [
      { label: 'Modul', value: 'Lineare Algebra' },
      { label: '$|\\mathbb{F}_q^{m\\times n}|$', value: '$q^{m \\cdot n}$' },
      { label: '$|GL_n(\\mathbb{F}_q)|$', value: '$\\prod_{i=0}^{n-1} (q^n - q^i)$' },
      { label: 'Symmetrisch', value: '$q^{n(n+1)/2}$' },
    ],
    sections: [
      {
        heading: 'Kardinalität von $GL_n(\\mathbb{F}_q)$',
        body: [
          'Eine $n\\times n$-Matrix ist genau dann invertierbar, wenn ihre $n$ Spalten linear unabhängig sind. Für Spalte 1 gibt es $q^n - 1$ Möglichkeiten (alles außer $0$), für Spalte 2 gibt es $q^n - q$ (nicht im Spann von Spalte 1), allgemein:',
          '$$|GL_n(\\mathbb{F}_q)| = (q^n - 1)(q^n - q)(q^n - q^2)\\cdots(q^n - q^{n-1})$$',
        ],
        table: {
          headers: ['Objekt über $\\mathbb{F}_q$', 'Anzahl / Formel', 'Beispiel ($q=2, n=2$)'],
          rows: [
            ['Alle $m\\times n$-Matrizen', '$q^{m \\cdot n}$', '$2^4 = 16$'],
            ['Invertierbare Matrizen $GL_n(\\mathbb{F}_q)$', '$\\prod_{i=0}^{n-1}(q^n - q^i)$', '$(4-1)(4-2) = 6$'],
            ['Symmetrische $n\\times n$-Matrizen', '$q^{n(n+1)/2}$', '$2^3 = 8$'],
            ['RREF-Matrizen mit Rang $r$', '$\\binom{n}{r}_q$ (Gauß-Binomial)', '$r=1: \\frac{2^2-1}{2-1} = 3$'],
          ],
        },
      },
      {
        heading: 'Symmetrische Matrizen & RREF-Matrizen',
        body: [
          'Eine symmetrische $n\\times n$-Matrix ($A^T = A$) ist durch ihre $n + \\frac{n(n-1)}{2} = \\frac{n(n+1)}{2}$ Einträge auf und oberhalb der Diagonale festgelegt $\\Rightarrow q^{n(n+1)/2}$ Matrizen.',
          'Die Anzahl der $m\\times n$-RREF-Matrizen mit Rang $r$ entspricht der Anzahl $r$-dimensionaler Unterräume von $\\mathbb{F}_q^n$, also dem **Gaußschen Binomialkoeffizienten** $\\binom{n}{r}_q$.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: $|GL_2(\\mathbb{F}_3)|$',
      steps: [
        'Spalte 1: $3^2 - 1 = 8$ Möglichkeiten.',
        'Spalte 2: $3^2 - 3 = 6$ Möglichkeiten.',
        'Gesamt: $|GL_2(\\mathbb{F}_3)| = 8 \\cdot 6 = 48$ invertierbare Matrizen.',
      ],
    },
    examTips: [
      'Bei $GL_n(\\mathbb{F}_q)$ zählt man **geordnete Basen** von $\\mathbb{F}_q^n$.',
    ],
    relatedSlugs: ['la-matrizen-inversion-fp', 'la-lineare-codes'],
    practiceTasks: [
      { moduleId: 'lin_alg', taskId: 'calc_gl_n_cardinality', label: 'GL_n(F_p) Kardinalität üben' },
      { moduleId: 'lin_alg', taskId: 'calc_field_vecspace_size', label: 'Vektorraum-Größe üben' },
      { moduleId: 'lin_alg', taskId: 'calc_field_symmetric_count', label: 'Symmetrische Matrizen üben' },
      { moduleId: 'lin_alg', taskId: 'calc_field_rref_rank_count', label: 'RREF-Rang-Anzahl üben' },
    ],
  },
  {
    slug: 'la-polynomraeume-darstellungsmatrix',
    title: 'Lineare Abbildungen auf Polynomräumen & Darstellungsmatrix',
    moduleId: 'lin_alg',
    category: 'abbildungen',
    categoryLabel: 'Lineare Abbildungen',
    summary:
      'Jede lineare Abbildung $\\varphi: V \\to W$ zwischen endlichdimensionalen Vektorräumen (wie dem Polynomraum $P_n$) lässt sich bezüglich gegebener Basen eindeutig als **Darstellungsmatrix** $M_B^C(\\varphi)$ schreiben.',
    tags: ['Polynomraum', 'Darstellungsmatrix', 'Bild', 'Kern', 'Defekt', 'Dimensionsformel'],
    infobox: [
      { label: 'Modul', value: 'Lineare Algebra' },
      { label: 'Spalten von $M_B^B$', value: 'Koordinatenvektoren von $\\varphi(b_j)$' },
      { label: 'Dimensionsformel', value: '$\\dim V = \\dim(\\ker \\varphi) + \\dim(\\operatorname{im} \\varphi)$' },
      { label: 'Verkettung', value: '$M_B^B(\\varphi^k) = (M_B^B(\\varphi))^k$' },
    ],
    sections: [
      {
        heading: 'Darstellungsmatrix $M_B^B(\\varphi)$ aufstellen',
        body: [
          '1. Wende $\\varphi$ auf jeden Basisvektor $b_1, \\dots, b_n$ an (z.B. Basis $B = (X^3, X^2, X, 1)$ von $P_3$).',
          '2. Schreibe jedes Bild $\\varphi(b_j)$ als Linearkombination der Basis $B$.',
          '3. Trage die Koeffizienten als **$j$-te Spalte** in die Matrix $M_B^B(\\varphi)$ ein.',
        ],
      },
      {
        heading: 'Bild, Kern & Defekt',
        body: [
          'Der **Rang** von $M_B^B(\\varphi)$ ist $\\dim(\\operatorname{im} \\varphi)$; die Pivotspalten von $M$ liefern eine Basis des Bildes. Der **Defekt** ist $\\dim(\\ker \\varphi) = \\dim V - \\operatorname{rg}(M)$.',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Ableitungsoperator $D(p) = p\'$ auf $P_2$ mit Basis $(X^2, X, 1)$',
      steps: [
        '$D(X^2) = 2X = 0\\cdot X^2 + 2\\cdot X + 0\\cdot 1 \\Rightarrow$ Spalte 1: $(0, 2, 0)^T$.',
        '$D(X) = 1 \\Rightarrow$ Spalte 2: $(0, 0, 1)^T$; $D(1) = 0 \\Rightarrow$ Spalte 3: $(0, 0, 0)^T$.',
        'Darstellungsmatrix: $M_B^B(D) = \\begin{pmatrix}0&0&0\\\\2&0&0\\\\0&1&0\\end{pmatrix}$, Rang $= 2$, Defekt $= 3 - 2 = 1$.',
      ],
    },
    examTips: [
      'Achte genau auf die **Reihenfolge der Basisvektoren** (absteigend $X^3, X^2, X, 1$ vs. aufsteigend $1, X, X^2, X^3$) — sonst stehen die Zeilen/Spalten spiegelverkehrt!',
    ],
    relatedSlugs: ['la-eigenwerte-diagonalisierbarkeit', 'la-matrizen-inversion-fp'],
    practiceTasks: [
      { moduleId: 'lin_alg', taskId: 'calc_poly_mapping_matrix', label: 'Darstellungsmatrix üben' },
      { moduleId: 'lin_alg', taskId: 'calc_poly_apply', label: 'Abbildung anwenden üben' },
      { moduleId: 'lin_alg', taskId: 'calc_poly_image_basis', label: 'Basis des Bildes üben' },
      { moduleId: 'lin_alg', taskId: 'calc_poly_defect', label: 'Defekt berechnen üben' },
      { moduleId: 'lin_alg', taskId: 'calc_poly_composition', label: 'Verkettung φ³ üben' },
    ],
  },
  {
    slug: 'la-eigenwerte-diagonalisierbarkeit',
    title: 'Eigenwerte, Charakteristisches Polynom & Diagonalisierbarkeit',
    moduleId: 'lin_alg',
    category: 'eigenwerte',
    categoryLabel: 'Eigenwerte & Eigenräume',
    summary:
      'Ein Skalar $\\lambda$ ist **Eigenwert** von $A$, wenn es einen Vektor $v \\neq 0$ mit $Av = \\lambda v$ gibt. Die Eigenwerte sind genau die Nullstellen des **charakteristischen Polynoms** $\\chi_A(X) = \\det(XI - A)$.',
    tags: ['Eigenwert', 'Eigenvektor', 'Eigenraum', 'Charakteristisches Polynom', 'Diagonalisierbarkeit'],
    infobox: [
      { label: 'Modul', value: 'Lineare Algebra' },
      { label: 'Char. Polynom', value: '$\\chi_A(X) = \\det(XI - A)$' },
      { label: 'Eigenraum', value: '$E_\\lambda = \\ker(A - \\lambda I)$' },
      { label: 'Diagonalisierbar', value: 'Zerfällt in Linearfaktoren & $\\mu_g(\\lambda) = \\mu_a(\\lambda)$' },
    ],
    sections: [
      {
        heading: 'Eigenwerte & Eigenräume bestimmen',
        body: [
          '1. Berechne $\\chi_A(X) = \\det(XI - A)$ und finde alle Nullstellen $\\lambda_i$ (inkl. **algebraischer Vielfachheit** $\\mu_a(\\lambda_i)$).',
          '2. Für jeden Eigenwert $\\lambda_i$ bestimme den Eigenraum $E_{\\lambda_i} = \\ker(A - \\lambda_i I)$. Seine Dimension ist die **geometrische Vielfachheit** $\\mu_g(\\lambda_i) = n - \\operatorname{rg}(A - \\lambda_i I)$.',
        ],
      },
      {
        heading: 'Wann ist $A$ diagonalisierbar?',
        body: [
          'Es gilt immer $1 \\le \\mu_g(\\lambda) \\le \\mu_a(\\lambda)$. Die Matrix $A$ ist genau dann **diagonalisierbar**, wenn $\\chi_A(X)$ vollständig in Linearfaktoren zerfällt **und** für jeden Eigenwert $\\mu_g(\\lambda) = \\mu_a(\\lambda)$ gilt (insbesondere immer, wenn alle $n$ Eigenwerte paarweise verschieden sind).',
        ],
      },
    ],
    example: {
      title: 'Probe-Trick für 3×3-Matrizen',
      steps: [
        'Die Summe aller Eigenwerte (mit Vielfachheit) ist stets gleich der Spur: $\\lambda_1 + \\lambda_2 + \\lambda_3 = \\operatorname{tr}(A)$.',
        'Das Produkt aller Eigenwerte ist stets gleich der Determinante: $\\lambda_1 \\cdot \\lambda_2 \\cdot \\lambda_3 = \\det(A)$.',
      ],
    },
    examTips: [
      'Nutze Spur & Determinante immer als Schnellprobe für dein charakteristisches Polynom!',
    ],
    relatedSlugs: ['la-determinanten-sarrus', 'la-polynomraeume-darstellungsmatrix'],
    practiceTasks: [
      { moduleId: 'lin_alg', taskId: 'calc_charpoly_expanded', label: 'Char. Polynom (ausmult.) üben' },
      { moduleId: 'lin_alg', taskId: 'calc_eigenvalues', label: 'Eigenwerte üben' },
      { moduleId: 'lin_alg', taskId: 'calc_eigenspace', label: 'Eigenraum üben' },
      { moduleId: 'lin_alg', taskId: 'calc_diagonalizable', label: 'Diagonalisierbarkeit üben' },
      { moduleId: 'lin_alg', taskId: 'calc_eigenbasis', label: 'Eigenbasis berechnen üben' },
    ],
  },
  {
    slug: 'la-lineare-codes',
    title: 'Lineare Codes: Parameter [n, k, d], Prüfmatrix & Decoding',
    moduleId: 'lin_alg',
    category: 'codes',
    categoryLabel: 'Lineare Codes',
    summary:
      'Ein **linearer $[n, k, d]$-Code** über $\\mathbb{F}_q$ ist ein $k$-dimensionaler Unterraum $C \\subseteq \\mathbb{F}_q^n$. Er wird durch eine **Erzeugermatrix** $G$ oder eine **Kontrollmatrix** $H$ ($H G^T = 0$) beschrieben.',
    tags: ['Linearer Code', 'Erzeugermatrix', 'Kontrollmatrix', 'Parity-Check', 'Hamming-Gewicht', 'Decoding'],
    infobox: [
      { label: 'Modul', value: 'Lineare Algebra' },
      { label: 'Parameter', value: '$n$ (Länge), $k$ (Dim.), $d$ (Min.-Gewicht)' },
      { label: 'Standardform', value: '$G = (I_k \\mid A) \\Rightarrow H = (-A^T \\mid I_{n-k})$' },
      { label: 'Codewort-Test', value: '$c \\in C \\iff H c^T = 0$' },
    ],
    sections: [
      {
        heading: 'Parameter $[n, k, d]$ bestimmen',
        body: [
          'Länge $n$ = Spaltenzahl von $G$; Dimension $k = \\operatorname{rg}(G)$ (Anzahl Codewörter $= q^k$). Da $C$ linear ist, stimmt der minimale Hamming-Abstand $d$ mit dem **minimalen Hamming-Gewicht** aller Codewörter $c \\neq 0$ überein.',
        ],
      },
      {
        heading: 'Kontrollmatrix $H$ aus Standardform',
        body: [
          'Ist $G = (I_k \\mid A)$ in systematischer Form, lautet die zugehörige Kontrollmatrix (Parity-Check-Matrix) direkt $H = (-A^T \\mid I_{n-k})$ (über $\\mathbb{F}_2$ gilt $-A^T = A^T$).',
        ],
      },
    ],
    example: {
      title: 'Beispiel über $\\mathbb{F}_2$: Kontrollmatrix aus $G = (I_2 \\mid A)$',
      steps: [
        'Gegeben $G = \\begin{pmatrix} 1 & 0 & 1 & 1 \\\\ 0 & 1 & 1 & 0 \\end{pmatrix}$, also $A = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix}$.',
        'Transponieren (über $\\mathbb{F}_2$ ist $-1 = 1$): $A^T = \\begin{pmatrix} 1 & 1 \\\\ 1 & 0 \\end{pmatrix}$.',
        'Kontrollmatrix: $H = (A^T \\mid I_2) = \\begin{pmatrix} 1 & 1 & 1 & 0 \\\\ 1 & 0 & 0 & 1 \\end{pmatrix}$.',
      ],
    },
    examTips: [
      'Vergleiche mit DatKom: Der **Hamming-Code** ist ein spezieller linearer $[7, 4, 3]$-Code über $\\mathbb{F}_2$!',
    ],
    relatedSlugs: ['la-endliche-koerper-kombinatorik', 'hamming-code-fec'],
    practiceTasks: [
      { moduleId: 'lin_alg', taskId: 'calc_linear_code_parameters', label: 'Code-Parameter üben' },
      { moduleId: 'lin_alg', taskId: 'calc_linear_code_parity_check', label: 'Kontrollmatrix üben' },
      { moduleId: 'lin_alg', taskId: 'calc_linear_code_nearest_neighbor', label: 'Nearest-Neighbor-Decoding üben' },
    ],
  },
];
