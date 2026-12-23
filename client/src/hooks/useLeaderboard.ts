import { useState, useCallback } from 'react';
import type { LeaderboardItem, LeaderboardFilterType, EloLeaderboardItem } from '../types';
import { API_BASE } from '../config';

/**
 * Shared module -> task mapping used by the leaderboard "Aufgabe" filter so the
 * task chips can be grouped by module. Keep in sync with ModuleSelector.tsx.
 */
export const LEADERBOARD_MODULE_TASKS: { module: string; tasks: { id: string; label: string }[] }[] = [
  {
    module: 'Lineare Algebra',
    tasks: [
      { id: 'lin_alg_det', label: '2x2 Determinante' },
      { id: 'lin_alg_det3x3', label: '3x3 Determinante (Sarrus)' },
      { id: 'lin_alg_matmul', label: 'Matrizenmultiplikation' },
      { id: 'calc_gl_n_cardinality', label: 'Kardinalität GL_n(F_p)' },
      { id: 'calc_param_determinant_finite_field', label: 'Determinante mit Parameter (F_p)' },
      { id: 'calc_poly_mapping_matrix', label: 'Darstellungsmatrix (Polynomräume)' },
      { id: 'calc_eigenbasis', label: 'Eigenbasis berechnen' },
      { id: 'calc_linear_code_parameters', label: 'Parameter linearer Codes' },
      { id: 'calc_param_matrix_invertible', label: 'Invertierbarkeit (Parameter, F_p)' },
      { id: 'calc_param_matrix_rank', label: 'Rang (Parameter, F_p)' },
      { id: 'calc_param_matrix_kernel', label: 'Kern/Lösungsraum (F_p)' },
      { id: 'calc_param_matrix_solution_count', label: 'Lösungsanzahl (F_p)' },
      { id: 'calc_poly_apply', label: 'Abbildung anwenden (Polynomraum)' },
      { id: 'calc_poly_image_basis', label: 'Basis des Bildes (Polynomraum)' },
      { id: 'calc_poly_defect', label: 'Defekt (Polynomraum)' },
      { id: 'calc_poly_composition', label: 'Verkettung φ³ (Polynomraum)' },
      { id: 'calc_charpoly_expanded', label: 'Charakteristisches Polynom (ausmult.)' },
      { id: 'calc_charpoly_factored', label: 'Charakteristisches Polynom (fakt.)' },
      { id: 'calc_eigenvalues', label: 'Eigenwerte & Vielfachheiten' },
      { id: 'calc_eigenspace', label: 'Eigenraum berechnen' },
      { id: 'calc_diagonalizable', label: 'Diagonalisierbarkeit' },
      { id: 'calc_linear_code_parity_check', label: 'Kontrollmatrix (Parity-Check)' },
      { id: 'calc_linear_code_nearest_neighbor', label: 'Nearest-Neighbor-Decoding' },
      { id: 'calc_field_vecspace_size', label: 'Vektorraum-Größe über F_q' },
      { id: 'calc_field_symmetric_count', label: 'Symmetrische Matrizen über F_q' },
      { id: 'calc_field_rref_rank_count', label: 'RREF-Matrizen mit festem Rang' },
      { id: 'calc_matrix_inverse_field', label: 'Matrizeninversion über F_p' },
      { id: 'calc_preimage_field', label: 'Urbild über F_p' },
    ],
  },
  {
    module: 'Betriebssysteme',
    tasks: [
      { id: 'os_bus_anki', label: 'BUS Quizfragen' },
      { id: 'os_page_table', label: 'Adressübersetzung' },
      { id: 'os_scheduling_gantt', label: 'Scheduling: Gantt (Drag & Drop)' },
      { id: 'os_scheduling_wait', label: 'Scheduling: Wartezeit' },
    ],
  },
  {
    module: 'Formale Systeme',
    tasks: [
      { id: 'formal_dfa_regex', label: 'DFA → Regulärer Ausdruck' },
      { id: 'formal_truth_table', label: 'Wahrheitstabellen' },
    ],
  },
  {
    module: 'Algorithmen & Datenstrukturen',
    tasks: [
      { id: 'dsal_bst_insert', label: 'BST: Wert einfügen' },
      { id: 'dsal_avl_insert', label: 'AVL-Baum: Wert einfügen' },
      { id: 'dsal_rb_insert', label: 'Rot-Schwarz-Baum: Wert einfügen' },
      { id: 'dsal_btree_insert', label: 'B-Baum: Wert einfügen' },
      { id: 'dsal_bst_delete', label: 'BST: Wert löschen' },
      { id: 'dsal_avl_delete', label: 'AVL-Baum: Wert löschen' },
      { id: 'dsal_rb_delete', label: 'Rot-Schwarz-Baum: Wert löschen' },
      { id: 'dsal_btree_delete', label: 'B-Baum: Wert löschen' },
      { id: 'dsal_sort_bubble', label: 'Bubblesort' },
      { id: 'dsal_sort_insertion', label: 'Insertionsort' },
      { id: 'dsal_sort_selection', label: 'Selectionsort' },
      { id: 'dsal_sort_quick', label: 'Quicksort' },
      { id: 'dsal_sort_merge', label: 'Mergesort' },
      { id: 'dsal_sort_heap', label: 'Heapsort' },
      { id: 'dsal_sort_counting', label: 'Countingsort' },
      { id: 'dsal_sort_bucket', label: 'Bucketsort' },
      { id: 'dsal_graph_bfs', label: 'Breitensuche (BFS)' },
      { id: 'dsal_graph_dfs', label: 'Tiefensuche (DFS)' },
      { id: 'dsal_graph_topo', label: 'Topologische Sortierung' },
      { id: 'dsal_graph_dijkstra', label: 'Dijkstra' },
      { id: 'dsal_graph_bellmanford', label: 'Bellman-Ford' },
      { id: 'dsal_graph_prim', label: 'Prim (Minimalbaum)' },
      { id: 'dsal_graph_kruskal', label: 'Kruskal (Minimalbaum)' },
      { id: 'dsal_graph_unionfind', label: 'Union-Find' },
      { id: 'dsal_graph_kosaraju', label: 'Kosaraju-Sharir' },
      { id: 'dsal_graph_floydwarshall', label: 'Floyd-Warshall' },
      { id: 'dsal_hash_div_open', label: 'Hashing: Division + Verkettung' },
      { id: 'dsal_hash_div_linear', label: 'Hashing: Division + lineare Sondierung' },
      { id: 'dsal_hash_div_quadratic', label: 'Hashing: Division + quadratische Sondierung' },
      { id: 'dsal_hash_mul_open', label: 'Hashing: Multiplikation + Verkettung' },
      { id: 'dsal_hash_mul_linear', label: 'Hashing: Multiplikation + lineare Sondierung' },
      { id: 'dsal_hash_mul_quadratic', label: 'Hashing: Multiplikation + quadratische Sondierung' },
      { id: 'dsal_opt_knapsack', label: 'Rucksackproblem (DP)' },
      { id: 'dsal_opt_lcs', label: 'Längste gemeinsame Teilfolge (DP)' },
      { id: 'dsal_opt_simplex', label: 'Simplex-Algorithmus' },
    ],
  },
  {
    module: 'Datenkommunikation',
    tasks: [
      { id: 'datkom_flashcards', label: 'DatKom Karteikarten' },
      { id: 'datkom_l1_nyquist_shannon', label: 'Nyquist & Shannon' },
      { id: 'datkom_l1_latency_bdp_dbm', label: 'Latenz, BDP & Dämpfung (dBm)' },
      { id: 'datkom_l1_cdm', label: 'Code Division Multiplexing (CDM)' },
      { id: 'datkom_l1_line_codes', label: 'Leitungscodes (Signalverlauf)' },
      { id: 'datkom_l1_qam', label: '8-QAM Konstellation & Modulation' },
      { id: 'datkom_l2_bit_stuffing', label: 'Bit-Stuffing & Entstuffing' },
      { id: 'datkom_l2_char_stuffing', label: 'Character-Stuffing (STX/ETX/DLE)' },
      { id: 'datkom_l2_crc', label: 'CRC-Prüfsumme' },
      { id: 'datkom_l2_hamming', label: 'Hamming-Code' },
      { id: 'datkom_l2_cross_parity', label: '2D-Kreuzparität' },
      { id: 'datkom_l2_fec_codebook', label: 'FEC-Codebuch & Hamming-Distanz' },
      { id: 'datkom_l2_per_parity', label: 'Paketfehlerrate (PER)' },
      { id: 'datkom_l2_arq_efficiency', label: 'Stop-and-Wait, Sliding-Window & HDLC' },
      { id: 'datkom_l2_saw_ber', label: 'Stop-and-Wait mit Bitfehlern (BER)' },
      { id: 'datkom_l2_aloha_csma', label: 'ALOHA, CSMA/CD & Token-Ring' },
      { id: 'datkom_l2_collision_window', label: 'Kollisionsfenster (ALOHA & CSMA/CD)' },
      { id: 'datkom_l2_stp', label: 'Spanning Tree Protocol (Switch-Netz)' },
      { id: 'datkom_l3_subnetting', label: 'IPv4-Subnetting & Longest-Prefix-Match' },
      { id: 'datkom_l3_nat_table', label: 'NAT-Abbildungstabelle (NAPT)' },
      { id: 'datkom_l3_fragmentation', label: 'IPv4-Fragmentierung' },
      { id: 'datkom_l3_ip_header_ipv6', label: 'IPv4-Hex-Header & IPv6' },
      { id: 'datkom_l3_pmtud', label: 'Path MTU Discovery (PMTUD)' },
      { id: 'datkom_l3_distance_vector', label: 'Distance-Vector-Update' },
      { id: 'datkom_l3_dv_table', label: 'Distance-Vector-Tabelle (Mehrere Runden)' },
      { id: 'datkom_l3_dijkstra_routing', label: 'Link-State-Routing (Dijkstra)' },
      { id: 'datkom_l3_arp_traceroute', label: 'ARP-Ablauf & Traceroute' },
      { id: 'datkom_l4_tcp_seq_ack', label: 'TCP Sequenz- & ACK-Nummern' },
      { id: 'datkom_l4_tcp_flow_control', label: 'TCP Flusskontrolle (Sliding Window)' },
      { id: 'datkom_l4_checksum', label: 'Internet-Prüfsumme (UDP/TCP)' },
    ],
  },
  {
    module: 'Berechenbarkeit und Komplexität',
    tasks: [
      { id: 'buk_knowledge', label: 'BuK Wissensfragen & Definitionen' },
      { id: 'buk_proof_rice', label: 'Beweise: Satz von Rice & Entscheidbarkeit' },
      { id: 'buk_proof_reductions', label: 'Beweise: Reduktionen (≤ₘ) & Semi-Entsch.' },
      { id: 'buk_proof_tm_ram', label: 'Beweise: TM, RAM & Diagonalisierung' },
      { id: 'buk_proof_loop_while', label: 'Beweise: LOOP, WHILE & Ackermann' },
      { id: 'buk_proof_pcp', label: 'Beweise: PCP & Kontextfreie Grammatiken' },
      { id: 'buk_proof_np_membership', label: 'Beweise: P, NP, Zertifikate & Cook-Levin' },
      { id: 'buk_proof_np_reductions', label: 'Beweise: NP-Vollständigkeit (≤ₚ)' },
      { id: 'buk_proof_classification', label: 'Beweise: Komplexitäts-Tabellen & Approx.' },
    ],
  },
];

/**
 * Fetches the global leaderboard (with optional module/task filters) and the
 * contextual side leaderboard used in the split-screen tasks view.
 */
export function useLeaderboard() {
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState<boolean>(false);
  const [leaderboardFilter, setLeaderboardFilter] = useState<LeaderboardFilterType>('global');
  const [selectedModuleFilter, setSelectedModuleFilter] = useState<string>('Gesamt');
  const [selectedTaskFilter, setSelectedTaskFilter] = useState<string>('lin_alg_det');
  const [selectedTaskModuleFilter, setSelectedTaskModuleFilter] = useState<string>('Lineare Algebra');

  const [sideLeaderboard, setSideLeaderboard] = useState<LeaderboardItem[]>([]);
  const [loadingSideLeaderboard, setLoadingSideLeaderboard] = useState<boolean>(false);

  const [eloLeaderboard, setEloLeaderboard] = useState<EloLeaderboardItem[]>([]);
  const [loadingEloLeaderboard, setLoadingEloLeaderboard] = useState<boolean>(false);

  const buildUrl = (filter: LeaderboardFilterType, module: string, task: string) => {
    let url = `${API_BASE}/api/tasks/leaderboard`;
    if (filter === 'module') {
      url += `?module=${encodeURIComponent(module)}`;
    } else if (filter === 'task') {
      url += `?taskId=${encodeURIComponent(task)}`;
    }
    return url;
  };

  const fetchLeaderboard = useCallback(async () => {
    setLoadingLeaderboard(true);
    const token = localStorage.getItem('auth_token');
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const response = await fetch(
        buildUrl(leaderboardFilter, selectedModuleFilter, selectedTaskFilter),
        { headers }
      );
      if (response.ok) {
        setLeaderboard(await response.json());
      }
    } catch (err) {
      console.error('Bestenliste konnte nicht geladen werden:', err);
    } finally {
      setLoadingLeaderboard(false);
    }
  }, [leaderboardFilter, selectedModuleFilter, selectedTaskFilter]);

  const fetchSideLeaderboard = useCallback(async (filterType: 'module' | 'task', filterValue: string) => {
    setLoadingSideLeaderboard(true);
    const token = localStorage.getItem('auth_token');
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    let url = `${API_BASE}/api/tasks/leaderboard`;
    if (filterType === 'module') {
      url += `?module=${encodeURIComponent(filterValue)}`;
    } else if (filterType === 'task') {
      url += `?taskId=${encodeURIComponent(filterValue)}`;
    }

    try {
      const response = await fetch(url, { headers });
      if (response.ok) {
        setSideLeaderboard(await response.json());
      }
    } catch (err) {
      console.error('Side leaderboard failed to fetch:', err);
    } finally {
      setLoadingSideLeaderboard(false);
    }
  }, []);

  const fetchEloLeaderboard = useCallback(async (moduleId?: string) => {
    setLoadingEloLeaderboard(true);
    const token = localStorage.getItem('auth_token');
    const headers: HeadersInit = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    let url = `${API_BASE}/api/tasks/elo-leaderboard`;
    if (moduleId) url += `?module=${encodeURIComponent(moduleId)}`;

    try {
      const response = await fetch(url, { headers });
      if (response.ok) {
        setEloLeaderboard(await response.json());
      }
    } catch (err) {
      console.error('Elo-Bestenliste konnte nicht geladen werden:', err);
    } finally {
      setLoadingEloLeaderboard(false);
    }
  }, []);

  return {
    leaderboard, setLeaderboard, loadingLeaderboard, leaderboardFilter, setLeaderboardFilter,
    selectedModuleFilter, setSelectedModuleFilter, selectedTaskFilter, setSelectedTaskFilter,
    selectedTaskModuleFilter, setSelectedTaskModuleFilter,
    sideLeaderboard, setSideLeaderboard, loadingSideLeaderboard,
    eloLeaderboard, loadingEloLeaderboard, fetchEloLeaderboard,
    fetchLeaderboard, fetchSideLeaderboard,
  };
}
