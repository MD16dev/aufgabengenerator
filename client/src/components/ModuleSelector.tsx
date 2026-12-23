import React, { useState, useMemo, useEffect } from 'react';
import { Binary, Cpu, Network, GitFork, Lock, ArrowRight, BookOpen, Search, Shuffle, X, CheckCircle2, Circle, Scale } from 'lucide-react';
import { LatexTextRenderer } from './MathRenderer';

function getTaskCategory(taskId: string): string | null {
  if (taskId === 'lin_alg_det' || taskId === 'lin_alg_det3x3' || taskId === 'lin_alg_matmul') return 'Grundlagen';
  if (taskId.startsWith('calc_poly_')) return 'Polynomräume';
  if (taskId.startsWith('calc_eigen') || taskId.startsWith('calc_charpoly_') || taskId === 'calc_diagonalizable') return 'Eigenwerte';
  if (taskId.startsWith('calc_linear_code_')) return 'Lineare Codes';
  if (
    taskId.startsWith('calc_param_') ||
    taskId.startsWith('calc_field_') ||
    taskId === 'calc_gl_n_cardinality' ||
    taskId === 'calc_matrix_inverse_field' ||
    taskId === 'calc_preimage_field'
  ) return 'Endliche Körper';
  if (
    taskId.startsWith('dsal_bst_') ||
    taskId.startsWith('dsal_avl_') ||
    taskId.startsWith('dsal_rb_') ||
    taskId.startsWith('dsal_btree_')
  ) return 'Bäume';
  if (taskId.startsWith('dsal_sort_')) return 'Sortieren';
  if (taskId.startsWith('dsal_graph_')) return 'Graphen';
  if (taskId.startsWith('dsal_hash_')) return 'Hashing';
  if (taskId.startsWith('dsal_opt_')) return 'Optimierung';
  if (taskId.startsWith('datkom_l1_')) return 'Schicht 1: Bitübertragung';
  if (taskId.startsWith('datkom_l2_')) return 'Schicht 2: Sicherung';
  if (taskId.startsWith('datkom_l3_')) return 'Schicht 3: Vermittlung';
  if (taskId.startsWith('datkom_l4_')) return 'Schicht 4: Transport';
  if (taskId === 'datkom_flashcards') return 'Wissen (Karteikarten)';
  if (taskId === 'buk_knowledge') return 'Wissen & Definitionen';
  if (taskId === 'buk_proof_rice' || taskId === 'buk_proof_reductions' || taskId === 'buk_proof_tm_ram' || taskId === 'buk_proof_pcp') {
    return 'Berechenbarkeit';
  }
  if (taskId === 'buk_proof_loop_while') return 'Turing-Mächtigkeit';
  if (taskId === 'buk_proof_np_membership' || taskId === 'buk_proof_np_reductions' || taskId === 'buk_proof_classification') {
    return 'Komplexität & Approximation';
  }
  return null;
}

function getBukTaskBadge(taskId: string): { label: string; className: string } | null {
  if (taskId === 'buk_knowledge') {
    return { label: 'Wissen', className: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25' };
  }
  if (taskId.startsWith('buk_proof_')) {
    return { label: 'Beweise', className: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25' };
  }
  return null;
}

function getDatkomLayerBadge(taskId: string): { label: string; className: string } | null {
  if (taskId.startsWith('datkom_l1_')) {
    return { label: 'L1', className: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25' };
  }
  if (taskId.startsWith('datkom_l2_')) {
    return { label: 'L2', className: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25' };
  }
  if (taskId.startsWith('datkom_l3_')) {
    return { label: 'L3', className: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25' };
  }
  if (taskId.startsWith('datkom_l4_')) {
    return { label: 'L4', className: 'bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/25' };
  }
  if (taskId === 'datkom_flashcards') {
    return { label: 'Theorie', className: 'bg-theme-bg text-theme-muted border-theme-border' };
  }
  return null;
}

const SEARCH_PLACEHOLDERS: Record<string, string> = {
  lin_alg: 'Aufgabentyp suchen (z. B. Determinante, Eigenwert, Matrix, Polynom...)',
  os: 'Aufgabentyp suchen (z. B. Seitentabelle, Scheduling, Gantt...)',
  algo_struct: 'Aufgabentyp suchen (z. B. AVL, Dijkstra, Quicksort, Hashing...)',
  datkom: 'Aufgabentyp suchen (z. B. CRC, Subnetting, TCP, STP, QAM, Dijkstra...)',
  buk: 'Aufgabentyp suchen (z. B. Rice, Reduktion, LOOP, Ackermann, PCP, NP, Cook-Levin...)',
};

interface ModuleSelectorProps {
  activeModule: string;
  onActiveModuleChange: (moduleId: string) => void;
  onSelectTask: (taskId: string) => void;
  taskProgress?: Record<string, { solved: number; revealed: number }>;
  semesterFilter?: 'all' | '2' | '3';
  onSemesterFilterChange?: (sem: 'all' | '2' | '3') => void;
}

interface TaskTypeInfo {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

interface ModuleInfo {
  id: string;
  name: string;
  abbreviation: string;
  semester: 2 | 3;
  icon: React.ReactNode;
  description: string;
  tasks: TaskTypeInfo[];
}

export const ModuleSelector: React.FC<ModuleSelectorProps> = ({
  activeModule,
  onActiveModuleChange,
  onSelectTask,
  taskProgress,
  semesterFilter = 'all',
  onSemesterFilterChange,
}) => {

  const modules: ModuleInfo[] = [
    {
      id: 'lin_alg',
      name: 'Lineare Algebra',
      abbreviation: 'LA',
      semester: 2,
      icon: <Binary className="w-6 h-6 text-purple-600 dark:text-purple-400" />,
      description: 'Matrizen, Determinanten, lineare Gleichungssysteme und Vektorräume.',
      tasks: [
        {
          id: 'lin_alg_det',
          name: '2x2 Determinante bestimmen',
          description: 'Berechne die Determinante einer zufällig generierten 2x2 Matrix.',
          isActive: true
        },
        {
          id: 'lin_alg_det3x3',
          name: '3x3 Determinante (Sarrus)',
          description: 'Berechne die Determinante einer 3x3 Matrix mit der Regel von Sarrus.',
          isActive: true
        },
        {
          id: 'lin_alg_matmul',
          name: 'Matrizenmultiplikation',
          description: 'Multipliziere zwei zufällig generierte Matrizen passender Dimension.',
          isActive: true
        },
        {
          id: 'calc_gl_n_cardinality',
          name: 'Kardinalität von $GL_n(\\mathbb{F}_p)$',
          description: 'Berechne die Anzahl invertierbarer Matrizen über $\\mathbb{F}_p$ mit der Produktformel.',
          isActive: true
        },
        {
          id: 'calc_param_determinant_finite_field',
          name: 'Determinante mit Parameter ($\\mathbb{F}_p$)',
          description: 'Determinante einer $3\\times 3$ Matrix mit Variable $a$ über einem endlichen Körper.',
          isActive: true
        },
        {
          id: 'calc_poly_mapping_matrix',
          name: 'Darstellungsmatrix (Polynomräume)',
          description: 'Finde $M_B^B(\\varphi)$ einer linearen Abbildung auf Polynomräumen.',
          isActive: true
        },
        {
          id: 'calc_eigenbasis',
          name: 'Eigenbasis berechnen',
          description: 'Basis des Eigenraums zum größten Eigenwert einer $3\\times 3$ Matrix.',
          isActive: true
        },
        {
          id: 'calc_linear_code_parameters',
          name: 'Parameter linearer Codes',
          description: 'Bestimme $[n,k,d]$ eines linearen Blockcodes über $\\mathbb{F}_2$.',
          isActive: true
        },
        // Kategorie 1 — parametrisierte Matrizen über F_p
        {
          id: 'calc_param_matrix_invertible',
          name: 'Invertierbarkeit (Parameter, $\\mathbb{F}_p$)',
          description: 'Für welche $a\\in\\mathbb{F}_p$ ist $A_a$ nicht invertierbar?',
          isActive: true
        },
        {
          id: 'calc_param_matrix_rank',
          name: 'Rang (Parameter, $\\mathbb{F}_p$)',
          description: 'Bestimme $\\operatorname{Rang}(A_a)$ für einen konkreten Wert von $a$.',
          isActive: true
        },
        {
          id: 'calc_param_matrix_kernel',
          name: 'Kern/Lösungsraum ($\\mathbb{F}_p$)',
          description: 'Basis des Lösungsraums $L(A_x,0)$ für einen eingesetzten Wert $x$.',
          isActive: true
        },
        {
          id: 'calc_param_matrix_solution_count',
          name: 'Lösungsanzahl ($\\mathbb{F}_p$)',
          description: 'Wie viele Lösungen hat $A_x\\cdot v = b$ für konkretes $x$?',
          isActive: true
        },
        // Kategorie 2 — lineare Abbildungen auf Polynomräumen
        {
          id: 'calc_poly_apply',
          name: 'Abbildung anwenden (Polynomraum)',
          description: 'Berechne $\\varphi(p(X))$ für ein generiertes Polynom $p(X)$.',
          isActive: true
        },
        {
          id: 'calc_poly_image_basis',
          name: 'Basis des Bildes (Polynomraum)',
          description: 'Bestimme eine Basis von $\\operatorname{Bild}(\\varphi)$.',
          isActive: true
        },
        {
          id: 'calc_poly_defect',
          name: 'Defekt (Polynomraum)',
          description: 'Bestimme den Defekt $\\operatorname{Def}(\\varphi) = 4 - \\operatorname{Rang}(M)$.',
          isActive: true
        },
        {
          id: 'calc_poly_composition',
          name: 'Verkettung $\\varphi^3$ (Polynomraum)',
          description: 'Basis von $\\operatorname{Bild}(\\varphi\\circ\\varphi\\circ\\varphi)$ via $M^3$.',
          isActive: true
        },
        // Kategorie 3 — Eigenwerte, Eigenvektoren, Diagonalisierbarkeit
        {
          id: 'calc_charpoly_expanded',
          name: 'Charakteristisches Polynom (ausmultipliziert)',
          description: 'Berechne $\\chi_A$ in Standardform $X^3 - aX^2 + bX - c$.',
          isActive: true
        },
        {
          id: 'calc_charpoly_factored',
          name: 'Charakteristisches Polynom (faktoriert)',
          description: 'Gib $\\chi_A$ in Linearfaktoren an.',
          isActive: true
        },
        {
          id: 'calc_eigenvalues',
          name: 'Eigenwerte & Vielfachheiten',
          description: 'Bestimme Eigenwerte und deren algebraische Vielfachheiten.',
          isActive: true
        },
        {
          id: 'calc_eigenspace',
          name: 'Eigenraum berechnen',
          description: 'Basis des Eigenraums zum kleinsten/großten Eigenwert.',
          isActive: true
        },
        {
          id: 'calc_diagonalizable',
          name: 'Diagonalisierbarkeit',
          description: 'Entscheide, ob $A$ diagonalisierbar ist; gib $T$ und $D$ an.',
          isActive: true
        },
        // Kategorie 4 — lineare Codes
        {
          id: 'calc_linear_code_parity_check',
          name: 'Kontrollmatrix (Parity-Check)',
          description: 'Bestimme eine Kontrollmatrix $H$ für den Code $C$.',
          isActive: true
        },
        {
          id: 'calc_linear_code_nearest_neighbor',
          name: 'Nearest-Neighbor-Decoding',
          description: 'Alle Codewörter mit minimalem Hamming-Abstand zu $v$.',
          isActive: true
        },
        // Kategorie 5 — Kombinatorik über F_q
        {
          id: 'calc_field_vecspace_size',
          name: 'Größe eines Matrizenraums',
          description: 'Wie viele Elemente hat $\\mathbb{F}_q^{m\\times n}$?',
          isActive: true
        },
        {
          id: 'calc_field_symmetric_count',
          name: 'Symmetrische Matrizen zählen',
          description: 'Wie viele symmetrische Matrizen in $\\mathbb{F}_q^{n\\times n}$?',
          isActive: true
        },
        {
          id: 'calc_field_rref_rank_count',
          name: 'RREF-Matrizen (Rang $r$)',
          description: 'Anzahl der RREF-Matrizen mit Rang $r$ über $\\mathbb{F}_q$.',
          isActive: true
        },
        // Kategorie 6 — Matrizeninversion & Basiswechsel über F_p
        {
          id: 'calc_matrix_inverse_field',
          name: 'Matrixinversion ($\\mathbb{F}_p$)',
          description: 'Bestimme $A^{-1}$ über einem endlichen Körper $\\mathbb{F}_p$.',
          isActive: true
        },
        {
          id: 'calc_preimage_field',
          name: 'Urbild bestimmen ($\\mathbb{F}_p$)',
          description: 'Löse $A\\cdot x = b$ und gib das Urbild $\\varphi^{-1}(\\{b\\})$ an.',
          isActive: true
        }
      ]
    },
    {
      id: 'os',
      name: 'Betriebssysteme',
      abbreviation: 'BUS',
      semester: 2,
      icon: <Cpu className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />,
      description: 'Seitentabellen, Speicherverwaltung, Scheduling und CPU-Prozesse.',
      tasks: [
        {
          id: 'os_bus_anki',
          name: 'BUS Quizfragen',
          description: 'Löse Multiple-Choice-Fragen zu Betriebssystemen und Systemsoftware.',
          isActive: true
        },
        {
          id: 'os_page_table',
          name: 'Adressübersetzung',
          description: 'Übersetze virtuelle in physikalische Adressen mit Seitentabellen.',
          isActive: true
        },
        {
          id: 'os_scheduling_wait',
          name: 'Scheduling: Wartezeit',
          description: 'Berechne die durchschnittliche Wartezeit für FIFO, SJF oder Round Robin.',
          isActive: true
        },
        {
          id: 'os_scheduling_gantt',
          name: 'Scheduling: Gantt (Drag&Drop)',
          description: 'Ziehe die Prozesse per Drag-and-Drop in die korrekte Reihenfolge.',
          isActive: true
        }
      ]
    },
    {
      id: 'formal_sys',
      name: 'Formale Systeme',
      abbreviation: 'FOSAP',
      semester: 2,
      icon: <Network className="w-6 h-6 text-blue-600 dark:text-blue-400" />,
      description: 'Automaten, formale Sprachen, Grammatiken und Aussagenlogik.',
      tasks: [
        {
          id: 'formal_dfa_regex',
          name: 'DFA in Regulären Ausdruck',
          description: 'Konvertiere einen deterministischen endlichen Automaten in eine Regex.',
          isActive: false
        },
        {
          id: 'formal_truth_table',
          name: 'Wahrheitstabellen erzeugen',
          description: 'Bestimme die Erfüllbarkeit aussagenlogischer Formeln via Wahrheitstabelle.',
          isActive: false
        }
      ]
    },
    {
      id: 'algo_struct',
      name: 'Algorithmen & Datenstrukturen',
      abbreviation: 'DSAL',
      semester: 2,
      icon: <GitFork className="w-6 h-6 text-pink-600 dark:text-pink-400" />,
      description: 'Bäume, Sortieralgorithmen, Graphentheorie und Komplexitätsanalyse.',
      tasks: [
        {
          id: 'dsal_bst_insert',
          name: 'BST: Wert einfügen',
          description: 'Füge einen Wert in einen Binär-Suchbaum ein (gleiche Werte → rechts).',
          isActive: true
        },
        {
          id: 'dsal_avl_insert',
          name: 'AVL-Baum: Wert einfügen',
          description: 'Füge einen Wert in einen AVL-Baum ein und balanciere per Rotation.',
          isActive: true
        },
        {
          id: 'dsal_rb_insert',
          name: 'Rot-Schwarz-Baum: Wert einfügen',
          description: 'Füge einen Wert in einen Rot-Schwarz-Baum ein (Recoloring/Rotationen).',
          isActive: true
        },
        {
          id: 'dsal_btree_insert',
          name: 'B-Baum: Wert einfügen',
          description: 'Füge einen Wert in einen B-Baum ein (Splits bei Überlauf).',
          isActive: true
        },
        {
          id: 'dsal_bst_delete',
          name: 'BST: Wert löschen',
          description: 'Lösche einen Wert aus einem Binär-Suchbaum (Inorder-Nachfolger bei 2 Kindern).',
          isActive: true
        },
        {
          id: 'dsal_avl_delete',
          name: 'AVL-Baum: Wert löschen',
          description: 'Lösche einen Wert aus einem AVL-Baum und balanciere per Rotation.',
          isActive: true
        },
        {
          id: 'dsal_rb_delete',
          name: 'Rot-Schwarz-Baum: Wert löschen',
          description: 'Lösche einen Wert aus einem Rot-Schwarz-Baum (Schwarzhöhe wiederherstellen).',
          isActive: true
        },
        {
          id: 'dsal_btree_delete',
          name: 'B-Baum: Wert löschen',
          description: 'Lösche einen Wert aus einem B-Baum (Borrow/Merge bei Unterlauf).',
          isActive: true
        },
        {
          id: 'dsal_sort_bubble',
          name: 'Bubblesort',
          description: 'Gib das Array nach einer Swap-Operation beim Bubblesort an.',
          isActive: true
        },
        {
          id: 'dsal_sort_insertion',
          name: 'Insertionsort',
          description: 'Gib das Array nach einer Iteration der äußeren Schleife beim Insertionsort an.',
          isActive: true
        },
        {
          id: 'dsal_sort_selection',
          name: 'Selectionsort',
          description: 'Gib das Array nach einer Swap-Operation beim Selectionsort an.',
          isActive: true
        },
        {
          id: 'dsal_sort_quick',
          name: 'Quicksort',
          description: 'Gib das Array nach einer Partition-Operation beim Quicksort an.',
          isActive: true
        },
        {
          id: 'dsal_sort_merge',
          name: 'Mergesort',
          description: 'Gib das Array nach einer Merge-Operation beim Mergesort an.',
          isActive: true
        },
        {
          id: 'dsal_sort_heap',
          name: 'Heapsort',
          description: 'Gib das Array nach einer Swap-Operation beim Heapsort an.',
          isActive: true
        },
        {
          id: 'dsal_sort_counting',
          name: 'Countingsort',
          description: 'Gib das sortierte Ergebnisarray beim Countingsort (Werte 0…9) an.',
          isActive: true
        },
        {
          id: 'dsal_sort_bucket',
          name: 'Bucketsort',
          description: 'Gib das sortierte Ergebnisarray beim Bucketsort (10 Buckets, Werte 0…99) an.',
          isActive: true
        },
        {
          id: 'dsal_graph_bfs',
          name: 'Breitensuche (BFS)',
          description: 'Gib die Knoten in der Reihenfolge ihrer Entdeckung bei der Breitensuche an.',
          isActive: true
        },
        {
          id: 'dsal_graph_dfs',
          name: 'Tiefensuche (DFS)',
          description: 'Gib die Knoten in der Reihenfolge ihrer Entdeckung bei der Tiefensuche an.',
          isActive: true
        },
        {
          id: 'dsal_graph_topo',
          name: 'Topologische Sortierung',
          description: 'Gib eine topologische Sortierung eines gerichteten azyklischen Graphen an.',
          isActive: true
        },
        {
          id: 'dsal_graph_dijkstra',
          name: 'Dijkstra',
          description: 'Berechne die kürzeste Distanz zu einem Zielknoten mit Dijkstra.',
          isActive: true
        },
        {
          id: 'dsal_graph_bellmanford',
          name: 'Bellman-Ford',
          description: 'Berechne die kürzeste Distanz zu einem Zielknoten mit Bellman-Ford.',
          isActive: true
        },
        {
          id: 'dsal_graph_prim',
          name: 'Prim (Minimalbaum)',
          description: 'Gib die Kanten des minimalen Spannbaums nach Prim an.',
          isActive: true
        },
        {
          id: 'dsal_graph_kruskal',
          name: 'Kruskal (Minimalbaum)',
          description: 'Gib die Kanten des minimalen Spannbaums nach Kruskal an.',
          isActive: true
        },
        {
          id: 'dsal_graph_unionfind',
          name: 'Union-Find',
          description: 'Bestimme den Repräsentanten eines Elements nach Union-Operationen.',
          isActive: true
        },
        {
          id: 'dsal_graph_kosaraju',
          name: 'Kosaraju-Sharir',
          description: 'Bestimme die starken Zusammenhangskomponenten mit Kosaraju-Sharir.',
          isActive: true
        },
        {
          id: 'dsal_graph_floydwarshall',
          name: 'Floyd-Warshall',
          description: 'Gib die finale all-pairs Distanzmatrix nach Floyd-Warshall an.',
          isActive: true
        },
        {
          id: 'dsal_hash_div_open',
          name: 'Hashing: Division + Verkettung',
          description: 'Belege eine Hash-Tabelle mit der Divisionsmethode und Verkettung.',
          isActive: true
        },
        {
          id: 'dsal_hash_div_linear',
          name: 'Hashing: Division + lineare Sondierung',
          description: 'Belege eine Hash-Tabelle mit der Divisionsmethode und linearer Sondierung.',
          isActive: true
        },
        {
          id: 'dsal_hash_div_quadratic',
          name: 'Hashing: Division + quadratische Sondierung',
          description: 'Belege eine Hash-Tabelle mit der Divisionsmethode und quadratischer Sondierung.',
          isActive: true
        },
        {
          id: 'dsal_hash_mul_open',
          name: 'Hashing: Multiplikation + Verkettung',
          description: 'Belege eine Hash-Tabelle mit der Multiplikationsmethode und Verkettung.',
          isActive: true
        },
        {
          id: 'dsal_hash_mul_linear',
          name: 'Hashing: Multiplikation + lineare Sondierung',
          description: 'Belege eine Hash-Tabelle mit der Multiplikationsmethode und linearer Sondierung.',
          isActive: true
        },
        {
          id: 'dsal_hash_mul_quadratic',
          name: 'Hashing: Multiplikation + quadratische Sondierung',
          description: 'Belege eine Hash-Tabelle mit der Multiplikationsmethode und quadratischer Sondierung.',
          isActive: true
        },
        {
          id: 'dsal_opt_knapsack',
          name: 'Rucksackproblem (DP)',
          description: 'Maximaler Gesamtwert und mitzunehmende Gegenstände per dynamischer Programmierung.',
          isActive: true
        },
        {
          id: 'dsal_opt_lcs',
          name: 'Längste gemeinsame Teilfolge (DP)',
          description: 'Bestimme die LCS zweier Zeichenfolgen mit dynamischer Programmierung.',
          isActive: true
        },
        {
          id: 'dsal_opt_simplex',
          name: 'Simplex-Algorithmus',
          description: 'Löse ein lineares Programm (Maximierung) mit dem Simplex-Algorithmus.',
          isActive: true
        }
      ]
    },
    {
      id: 'datkom',
      name: 'Datenkommunikation',
      abbreviation: 'DatKom',
      semester: 3,
      icon: <Network className="w-6 h-6 text-sky-600 dark:text-sky-400" />,
      description: 'Bitübertragung, Sicherung, Vermittlung & Transport (bis exkl. TCP Congestion Control).',
      tasks: [
        {
          id: 'datkom_flashcards',
          name: 'DatKom Karteikarten (nach Schicht filterbar)',
          description: 'Wissens-Karteikarten zu Einführung sowie Schicht 1–4 (ohne TCP Congestion Control).',
          isActive: true
        },
        {
          id: 'datkom_l1_nyquist_shannon',
          name: 'Nyquist & Shannon (Bandbreite & Datenrate)',
          description: 'Berechne Bandbreite, Shannon-Kapazität, effektive Datenrate und Audio-Abtastrate.',
          isActive: true
        },
        {
          id: 'datkom_l1_latency_bdp_dbm',
          name: 'Latenz, BDP & Dämpfung (dBm)',
          description: 'Signallaufzeit, Bits auf der Leitung (Bandwidth-Delay-Product) und Sendeleistung in mW.',
          isActive: true
        },
        {
          id: 'datkom_l1_cdm',
          name: 'Code Division Multiplexing (CDM)',
          description: 'Überlagerung und Dekodierung orthogonaler Spreizcodes via Skalarprodukt.',
          isActive: true
        },
        {
          id: 'datkom_l1_line_codes',
          name: 'Leitungscodes (SVG-Signalverlauf)',
          description: 'Dekodieren, interaktiv selbst zeichnen und Code erkennen für alle 11 Leitungscodes (NRZ, Bi-Phase, DBi-Phase, RZ, AMI).',
          isActive: true
        },
        {
          id: 'datkom_l1_qam',
          name: '8-QAM Konstellation & Modulation',
          description: 'Dekodiere 8-QAM-Symbole (Phase $\\varphi$ und Amplitude $A$) in Bitfolgen.',
          isActive: true
        },
        {
          id: 'datkom_l2_bit_stuffing',
          name: 'Bit-Stuffing & Entstuffing (HDLC)',
          description: 'Codetransparenz mit Flag 01111110: Nutzdaten stuffen und wieder entstuffen.',
          isActive: true
        },
        {
          id: 'datkom_l2_char_stuffing',
          name: 'Character-Stuffing (STX/ETX/DLE)',
          description: 'Rahmenbildung mit DLE STX / DLE ETX und Maskierung von DLE-Zeichen.',
          isActive: true
        },
        {
          id: 'datkom_l2_crc',
          name: 'CRC-Prüfsumme berechnen',
          description: 'Polynomdivision modulo 2 (XOR) mit gegebenem Generatorpolynom $G(x)$.',
          isActive: true
        },
        {
          id: 'datkom_l2_hamming',
          name: 'Hamming-Code (Codierung & Syndrom)',
          description: 'Hamming-Codewort mit gerader Parität berechnen oder 1-Bit-Fehlerposition bestimmen.',
          isActive: true
        },
        {
          id: 'datkom_l2_cross_parity',
          name: '2D-Kreuzparität (Berechnung & Fehlerort)',
          description: 'Zeilen-/Spaltenparität einer $4\\times 4$-Matrix berechnen oder gekipptes Bit lokalisieren.',
          isActive: true
        },
        {
          id: 'datkom_l2_fec_codebook',
          name: 'FEC-Codebuch & Hamming-Distanz',
          description: 'Minimalen Hamming-Abstand bestimmen und fehlerhafte Bitfolgen per Nearest-Neighbor dekodieren.',
          isActive: true
        },
        {
          id: 'datkom_l2_per_parity',
          name: 'Paketfehlerrate (PER)',
          description: 'Berechne die Paketfehlerrate aus Bitfehlerrate (BER) und Paketlänge.',
          isActive: true
        },
        {
          id: 'datkom_l2_arq_efficiency',
          name: 'Stop-and-Wait, Sliding-Window & HDLC',
          description: 'Nutzdatenrate bei Stop-and-Wait, Go-Back-N-Auslastung und HDLC-Sequenznummern.',
          isActive: true
        },
        {
          id: 'datkom_l2_saw_ber',
          name: 'Stop-and-Wait mit Bitfehlern (BER)',
          description: 'Mittlere Nutzdatenrate bei Stop-and-Wait mit ACK/NAK und gegebener Bitfehlerrate.',
          isActive: true
        },
        {
          id: 'datkom_l2_aloha_csma',
          name: 'ALOHA, CSMA/CD & Token-Ring',
          description: 'Durchsatz bei (Slotted) ALOHA, CSMA/CD-Mindestrahmenlänge und Token-Ring-Umlaufzeit.',
          isActive: true
        },
        {
          id: 'datkom_l2_collision_window',
          name: 'Kollisionsfenster (ALOHA & CSMA/CD)',
          description: 'Bestimme das genaue Kollisionszeitfenster zwischen zwei Stationen auf Bus oder Funkkanal.',
          isActive: true
        },
        {
          id: 'datkom_l2_stp',
          name: 'Spanning Tree Protocol (Switch-Netz)',
          description: 'Visuelles 6-Switch-Netz: Root Bridge, IEEE 802.1D-Pfadkosten, Root Ports (RP) & Blocking (BL).',
          isActive: true
        },
        {
          id: 'datkom_l3_subnetting',
          name: 'IPv4-Subnetting & Longest-Prefix-Match',
          description: 'Routing-Entscheidung via Longest-Prefix-Match sowie Netz- und Broadcast-Adressen.',
          isActive: true
        },
        {
          id: 'datkom_l3_nat_table',
          name: 'NAT-Abbildungstabelle (NAPT)',
          description: 'Port-Kollisionen erkennen, globale Ports zuordnen und Rückpakete an lokale IPs übersetzen.',
          isActive: true
        },
        {
          id: 'datkom_l3_fragmentation',
          name: 'IPv4-Fragmentierung',
          description: 'Berechne Fragmentanzahl, Total Length und Fragment Offset (8-Byte-Einheiten) für gegebene MTU.',
          isActive: true
        },
        {
          id: 'datkom_l3_ip_header_ipv6',
          name: 'IPv4-Hex-Header & IPv6-Kürzung',
          description: 'Quell-IP und Hop-Count (TTL) aus Hex-Dump lesen oder IPv6-Adressen kanonisch kürzen.',
          isActive: true
        },
        {
          id: 'datkom_l3_pmtud',
          name: 'Path MTU Discovery (PMTUD-Graph)',
          description: 'Visueller Graph mit (Latenz, MTU): kürzesten Pfad und Flaschenhals-MTU bestimmen.',
          isActive: true
        },
        {
          id: 'datkom_l3_distance_vector',
          name: 'Distance-Vector-Update (Bellman-Ford)',
          description: 'Minimale Pfadkosten und Next Hop aus empfangenen Abstandsvektoren berechnen.',
          isActive: true
        },
        {
          id: 'datkom_l3_dv_table',
          name: 'Distance-Vector-Tabelle (Mehrere Runden)',
          description: 'Visuelles 6-Router-Netz: synchrone Weiterleitungstabellen über Runde 1 und Runde 2 verfolgen.',
          isActive: true
        },
        {
          id: 'datkom_l3_dijkstra_routing',
          name: 'Link-State-Routing (Dijkstra-Tabelle)',
          description: 'Visuelles 6-Router-Netz: Dijkstra-Fixierungsreihenfolge, Pfadkosten & Next Hop bestimmen.',
          isActive: true
        },
        {
          id: 'datkom_l3_arp_traceroute',
          name: 'ARP-Ablauf & Traceroute (Multi-Router)',
          description: 'Visuelle Router-Kette: ARP-Requests bei leeren Caches sowie Traceroute-TTLs & ICMP-Antworten.',
          isActive: true
        },
        {
          id: 'datkom_l4_tcp_seq_ack',
          name: 'TCP Sequenz- & ACK-Nummern',
          description: 'Three-Way-Handshake und kumulative ACK-Nummern beim TCP-Datenaustausch.',
          isActive: true
        },
        {
          id: 'datkom_l4_tcp_flow_control',
          name: 'TCP Flusskontrolle (Sliding Window)',
          description: 'Advertised Window (rwnd) und noch sendbare Bytes aus Puffer- und Zeigerständen berechnen.',
          isActive: true
        },
        {
          id: 'datkom_l4_checksum',
          name: 'Internet-Prüfsumme (UDP/TCP)',
          description: '16-Bit-Einerkomplement-Summe mit End-Around-Carry und Bit-Invertierung berechnen.',
          isActive: true
        }
      ]
    },
    {
      id: 'buk',
      name: 'Berechenbarkeit und Komplexität',
      abbreviation: 'BuK',
      semester: 3,
      icon: <Scale className="w-6 h-6 text-amber-600 dark:text-amber-400" />,
      description: 'Beweisaufgabensammlungen & Wissensfragen nach Prof. Martin Hoefer (Rice, Reduktionen, LOOP/WHILE, PCP, NP & Approximation).',
      tasks: [
        {
          id: 'buk_knowledge',
          name: 'BuK Definitionen, Sätze & Standardbeweise',
          description: 'Alle Vorlesungs-Definitionen, Sätze & auswendig reproduzierbaren Standardbeweise (Klausurtyp A) nach Thema und Typ filterbar.',
          isActive: true
        },
        {
          id: 'buk_proof_rice',
          name: 'Beweise: Satz von Rice & Entscheidbarkeit',
          description: 'Satz von Rice im 4-Schritte-Schema nach Prof. Hoefer inkl. typischer Klausur-Fangfragen ($L = \\emptyset$, $L = G$, syntaktisch vs. semantisch).',
          isActive: true
        },
        {
          id: 'buk_proof_reductions',
          name: 'Beweise: Reduktionen ($\\le_m$) & Semi-Entscheidbarkeit',
          description: 'Unterprogrammtechnik, Many-One-Reduktionen ($H, H_\\varepsilon, H_{\\text{tot}}$), Dovetailing, kanonische Aufzähler & Abschlusseigenschaften.',
          isActive: true
        },
        {
          id: 'buk_proof_tm_ram',
          name: 'Beweise: TM, RAM, Kostenmaße & Diagonalisierung',
          description: 'Diagonalisierungsbeweise, Überabzählbarkeit, TM-Konfigurationsschranken sowie RAM-Laufzeitanalysen (uniform vs. logarithmisch).',
          isActive: true
        },
        {
          id: 'buk_proof_loop_while',
          name: 'Beweise: LOOP, WHILE, Ackermann & Turing-Mächtigkeit',
          description: 'Wachstumslemma $F_P(n) < A(m_P, n)$, $k$-WHILE, LOOP-A, Tiefe-1-WHILE sowie Tireless Turtle & Lazy Lizard.',
          isActive: true
        },
        {
          id: 'buk_proof_pcp',
          name: 'Beweise: PCP & Kontextfreie Grammatiken',
          description: 'Postsches Korrespondenzproblem (unär, binär, Palindrom-PCP, beschränktes PCP) & Reduktionen auf CFG-Entscheidungsprobleme.',
          isActive: true
        },
        {
          id: 'buk_proof_np_membership',
          name: 'Beweise: P, NP, Zertifikate & Cook-Levin',
          description: 'Nachweis $L \\in \\text{NP}$ via Zertifikat & Verifizierer, Optimieren vs. Entscheiden, $P \\subseteq \\text{NP}$ sowie Cook-Levin (Variablen & Phasen A–C).',
          isActive: true
        },
        {
          id: 'buk_proof_np_reductions',
          name: 'Beweise: NP-Vollständigkeit & Reduktionen ($\\le_p$)',
          description: 'Polynomielle Reduktionen im 5-Schritte-Schema (SMALL CYCLE, FVS, COLORING, NUMMERIERUNG, CLIQUE/IS/VC, stark vs. schwach NP).',
          isActive: true
        },
        {
          id: 'buk_proof_classification',
          name: 'Beweise: Komplexitäts-Tabellen & Approximation',
          description: 'Prof. Hoefers Reduktionsketten-Tabellen ($\\le_p$ vs. $\\le_m$), Trennungsbeispiele sowie 2-Approximationen (VC, $\\Delta$-TSP, Coloring).',
          isActive: true
        }
      ]
    }
  ];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Alle');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unsolved' | 'solved'>('all');

  useEffect(() => {
    setSearchQuery('');
    setSelectedCategory('Alle');
    setStatusFilter('all');
  }, [activeModule]);

  const visibleModules = useMemo(
    () => (semesterFilter === 'all' ? modules : modules.filter((m) => String(m.semester) === semesterFilter)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [semesterFilter],
  );

  useEffect(() => {
    if (visibleModules.length > 0 && !visibleModules.some((m) => m.id === activeModule)) {
      onActiveModuleChange(visibleModules[0].id);
    }
  }, [visibleModules, activeModule, onActiveModuleChange]);

  const activeModuleData = visibleModules.find(m => m.id === activeModule) || visibleModules[0] || modules[0];
  const activeModuleTasks = useMemo(
    () => activeModuleData.tasks.filter((t) => t.isActive),
    [activeModuleData],
  );
  const moduleHasActiveTasks = activeModuleTasks.length > 0;

  const solvedTypeCount = useMemo(
    () => activeModuleTasks.filter((t) => (taskProgress?.[t.id]?.solved ?? 0) > 0).length,
    [activeModuleTasks, taskProgress],
  );
  const unsolvedTypeCount = activeModuleTasks.length - solvedTypeCount;

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const t of activeModuleData.tasks) {
      const cat = getTaskCategory(t.id);
      if (cat) set.add(cat);
    }
    return set.size > 1 ? ['Alle', ...Array.from(set)] : [];
  }, [activeModuleData]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeModuleData.tasks.filter((t) => {
      if (selectedCategory !== 'Alle' && getTaskCategory(t.id) !== selectedCategory) {
        return false;
      }
      const solvedCount = taskProgress?.[t.id]?.solved ?? 0;
      if (statusFilter === 'unsolved' && solvedCount > 0) {
        return false;
      }
      if (statusFilter === 'solved' && solvedCount === 0) {
        return false;
      }
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    });
  }, [activeModuleData, searchQuery, selectedCategory, statusFilter, taskProgress]);

  const handleRandomTask = () => {
    const pool = filteredTasks.filter((t) => t.isActive);
    const candidates = pool.length > 0 ? pool : activeModuleData.tasks.filter((t) => t.isActive);
    if (candidates.length === 0) return;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    onSelectTask(pick.id);
  };

  return (
    <div className="w-full max-w-5xl mx-auto animate-fadeIn" id="module-selector-dashboard">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-theme-primary mb-1">
            Module &amp; Aufgabentypen
          </h2>
          <p className="text-theme-muted text-sm max-w-xl">
            Wähle ein Fach und starte direkt eine frisch generierte Übungsaufgabe.
          </p>
        </div>

        <div
          className="inline-flex items-center p-1 rounded-xl bg-theme-card border border-theme-border shrink-0 self-start sm:self-auto"
          role="group"
          aria-label="Semesterfilter"
        >
          {([
            { id: 'all', label: 'Alle' },
            { id: '2', label: '2. Sem.' },
            { id: '3', label: '3. Sem.' },
          ] as const).map((opt) => {
            const active = semesterFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onSemesterFilterChange?.(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'text-theme-secondary hover:text-theme-primary'
                }`}
                id={`semester-filter-${opt.id}`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Module Navigation Grid */}
      <div
        className={`grid grid-cols-1 gap-3 mb-6 ${
          visibleModules.length === 1
            ? 'sm:grid-cols-1 max-w-md'
            : visibleModules.length === 2
            ? 'sm:grid-cols-2'
            : visibleModules.length === 4
            ? 'sm:grid-cols-2'
            : 'sm:grid-cols-2 xl:grid-cols-3'
        }`}
      >
        {visibleModules.map((mod) => {
          const isSelected = mod.id === activeModuleData.id;
          const activeCount = mod.tasks.filter((t) => t.isActive).length;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onActiveModuleChange(mod.id)}
              className={`p-4 rounded-2xl border text-left flex flex-col gap-2.5 cursor-pointer transition-all ${
                isSelected
                  ? 'bg-violet-500/10 border-violet-500/50 shadow-sm ring-1 ring-violet-500/20'
                  : 'surface-card hover:border-violet-500/35'
              }`}
              id={`module-btn-${mod.id}`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 bg-theme-bg rounded-xl border border-theme-border theme-icon-box shrink-0 transition-colors">
                    {mod.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className={`font-bold font-display text-base leading-tight tracking-tight transition-colors ${
                      isSelected ? 'text-violet-600 dark:text-violet-400' : 'text-theme-primary'
                    }`}>
                      {mod.abbreviation}
                    </h3>
                    <span className="text-xs font-medium text-theme-secondary block truncate mt-0.5">
                      {mod.name}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {activeCount === 0 && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md border bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400 whitespace-nowrap">
                      WIP
                    </span>
                  )}
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md border bg-theme-bg border-theme-border text-theme-muted whitespace-nowrap">
                    {mod.semester}. Sem.
                  </span>
                </div>
              </div>
              <p className="text-theme-muted text-xs leading-relaxed line-clamp-2">
                {mod.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Tasks Section for the Active Module */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-theme-border">
          <div className="flex flex-wrap items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-violet-600 dark:text-violet-400" aria-hidden="true" />
            <h3 className="text-base font-semibold font-display text-theme-primary">
              {activeModuleData.name} ({activeModuleData.abbreviation})
            </h3>
            {moduleHasActiveTasks && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 tabular-nums"
                title="Bereits mindestens einmal gelöste Aufgabentypen in diesem Fach"
              >
                <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                {solvedTypeCount} / {activeModuleTasks.length} erledigt
              </span>
            )}
          </div>
          {moduleHasActiveTasks && (
            <button
              type="button"
              onClick={handleRandomTask}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm cursor-pointer self-start sm:self-auto"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" /> Zufällige Aufgabe
            </button>
          )}
        </div>

        {/* Search, Status & Category Filter Bar */}
        {moduleHasActiveTasks && (
          <div className="space-y-3 mb-5">
            {activeModuleData.tasks.length > 4 && (
              <div className="relative">
                <Search className="w-4 h-4 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={SEARCH_PLACEHOLDERS[activeModule] ?? 'Aufgabentyp suchen...'}
                  aria-label="Aufgabentyp suchen"
                  className="w-full pl-9 pr-9 py-2 bg-theme-input border border-theme-border rounded-xl text-xs sm:text-sm text-theme-primary placeholder:text-theme-muted/70 focus:border-violet-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Suche leeren"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-theme-muted hover:text-theme-primary cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Statusfilter">
              {([
                { id: 'all', label: `Alle (${activeModuleTasks.length})` },
                { id: 'unsolved', label: `Noch offen (${unsolvedTypeCount})` },
                { id: 'solved', label: `Erledigt (${solvedTypeCount})` },
              ] as const).map((opt) => {
                const active = statusFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStatusFilter(opt.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? opt.id === 'solved'
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'bg-violet-600 border-violet-600 text-white'
                        : 'surface-card text-theme-secondary hover:text-theme-primary'
                    }`}
                  >
                    {opt.id === 'solved' && <CheckCircle2 className="w-3 h-3" aria-hidden="true" />}
                    {opt.id === 'unsolved' && <Circle className="w-3 h-3" aria-hidden="true" />}
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {categories.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-violet-600 border-violet-600 text-white'
                          : 'surface-card text-theme-secondary hover:text-theme-primary'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="relative">
          <div
            className={`grid grid-cols-1 md:grid-cols-2 gap-3 transition-all ${
              moduleHasActiveTasks ? '' : 'blur-sm opacity-40 pointer-events-none select-none'
            }`}
          >
            {filteredTasks.map((task) => {
              const progress = taskProgress?.[task.id];
              const solvedCount = progress?.solved ?? 0;
              const revealedCount = progress?.revealed ?? 0;
              const isSolved = solvedCount > 0;
              return (
              <div
                key={task.id}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all ${
                  task.isActive
                    ? isSolved
                      ? 'surface-card border-emerald-500/35 hover:border-emerald-500/60 hover:-translate-y-0.5 group cursor-pointer'
                      : 'surface-card hover:border-violet-500/40 hover:-translate-y-0.5 group cursor-pointer'
                    : 'bg-theme-card/40 border-theme-border/40 opacity-55'
                }`}
                onClick={() => task.isActive && onSelectTask(task.id)}
                id={`task-card-${task.id}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <h4 className="font-semibold text-sm text-theme-primary group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors leading-snug">
                      <LatexTextRenderer text={task.name} />
                    </h4>
                    {!task.isActive ? (
                      <div className="flex items-center gap-1 text-theme-muted text-[11px] font-medium shrink-0">
                        <Lock className="w-3 h-3" aria-hidden="true" /> Bald
                      </div>
                    ) : selectedCategory === 'Alle' && activeModule === 'datkom' ? (() => {
                      const badge = getDatkomLayerBadge(task.id);
                      return badge ? (
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border shrink-0 ${badge.className}`}>
                          {badge.label}
                        </span>
                      ) : null;
                    })() : selectedCategory === 'Alle' && activeModule === 'buk' ? (() => {
                      const badge = getBukTaskBadge(task.id);
                      return badge ? (
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border shrink-0 ${badge.className}`}>
                          {badge.label}
                        </span>
                      ) : null;
                    })() : null}
                  </div>
                  <div className="text-theme-muted text-xs leading-relaxed mb-3">
                    <LatexTextRenderer text={task.description} />
                  </div>
                </div>

                {task.isActive && (
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
                      Üben <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </div>
                    {isSolved ? (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 tabular-nums"
                        title={`${solvedCount}× erfolgreich gelöst`}
                      >
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        {solvedCount}× gelöst
                      </span>
                    ) : revealedCount > 0 ? (
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/25"
                        title="Lösung angesehen, aber noch nicht gelöst"
                      >
                        Angesehen
                      </span>
                    ) : null}
                  </div>
                )}
              </div>
              );
            })}
          </div>

          {moduleHasActiveTasks && filteredTasks.length === 0 && (
            <div className="py-10 text-center space-y-2.5">
              <p className="text-sm text-theme-muted">
                {searchQuery
                  ? `Keine Aufgabentypen für „${searchQuery}“ gefunden.`
                  : statusFilter === 'unsolved'
                  ? 'Alle Aufgabentypen in dieser Auswahl wurden bereits gelöst!'
                  : statusFilter === 'solved'
                  ? 'In dieser Auswahl hast du noch keinen Aufgabentyp gelöst.'
                  : 'Keine passenden Aufgabentypen gefunden.'}
              </p>
              {(searchQuery || statusFilter !== 'all' || selectedCategory !== 'Alle') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('all');
                    setSelectedCategory('Alle');
                  }}
                  className="text-xs font-semibold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
                >
                  Filter zurücksetzen
                </button>
              )}
            </div>
          )}

          {!moduleHasActiveTasks && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none">
              <span className="text-2xl md:text-3xl font-bold font-display text-theme-primary/85 tracking-tight">
                Work in Progress
              </span>
              <span className="text-xs font-medium text-theme-muted">
                An diesem Modul wird noch gearbeitet
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ModuleSelector;
