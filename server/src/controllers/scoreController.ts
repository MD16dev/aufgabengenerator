import { Response, NextFunction } from 'express';
import { prisma } from '../utils/db';
import { AuthenticatedRequest } from '../middleware/auth';

const TASK_TYPE_NAMES: Record<string, string> = {
  lin_alg_det: '2x2 Determinante',
  lin_alg_det3x3: '3x3 Determinante (Sarrus)',
  lin_alg_matmul: 'Matrizenmultiplikation',
  calc_gl_n_cardinality: 'Kardinalität GL_n(F_p)',
  calc_param_determinant_finite_field: 'Determinante mit Parameter (F_p)',
  calc_poly_mapping_matrix: 'Darstellungsmatrix (Polynomräume)',
  calc_eigenbasis: 'Eigenbasis berechnen',
  calc_linear_code_parameters: 'Parameter linearer Codes',
  calc_param_matrix_invertible: 'Invertierbarkeit (Parameter, F_p)',
  calc_param_matrix_rank: 'Rang (Parameter, F_p)',
  calc_param_matrix_kernel: 'Kern/Lösungsraum (F_p)',
  calc_param_matrix_solution_count: 'Lösungsanzahl (F_p)',
  calc_poly_apply: 'Abbildung anwenden (Polynomraum)',
  calc_poly_image_basis: 'Basis des Bildes (Polynomraum)',
  calc_poly_defect: 'Defekt (Polynomraum)',
  calc_poly_composition: 'Verkettung φ³ (Polynomraum)',
  calc_charpoly_expanded: 'Charakteristisches Polynom (ausmultipliziert)',
  calc_charpoly_factored: 'Charakteristisches Polynom (faktoriert)',
  calc_eigenvalues: 'Eigenwerte & Vielfachheiten',
  calc_eigenspace: 'Eigenraum berechnen',
  calc_diagonalizable: 'Diagonalisierbarkeit',
  calc_linear_code_parity_check: 'Kontrollmatrix (Parity-Check)',
  calc_linear_code_nearest_neighbor: 'Nearest-Neighbor-Decoding',
  calc_field_vecspace_size: 'Größe eines Vektorraums über F_q',
  calc_field_symmetric_count: 'Anzahl symmetrischer Matrizen über F_q',
  calc_field_rref_rank_count: 'RREF-Matrizen mit festem Rang',
  calc_matrix_inverse_field: 'Matrizeninversion über F_p',
  calc_preimage_field: 'Urbild bestimmen über F_p',
  os_bus_anki: 'BUS Quizfragen',
  os_page_table: 'Adressübersetzung',
  os_scheduling_gantt: 'Scheduling: Gantt (Drag&Drop)',
  os_scheduling_wait: 'Scheduling: Wartezeit',
  dsal_bst_insert: 'BST: Wert einfügen',
  dsal_avl_insert: 'AVL-Baum: Wert einfügen',
  dsal_rb_insert: 'Rot-Schwarz-Baum: Wert einfügen',
  dsal_btree_insert: 'B-Baum: Wert einfügen',
  dsal_bst_delete: 'BST: Wert löschen',
  dsal_avl_delete: 'AVL-Baum: Wert löschen',
  dsal_rb_delete: 'Rot-Schwarz-Baum: Wert löschen',
  dsal_btree_delete: 'B-Baum: Wert löschen',
  dsal_sort_bubble: 'Bubblesort',
  dsal_sort_insertion: 'Insertionsort',
  dsal_sort_selection: 'Selectionsort',
  dsal_sort_quick: 'Quicksort',
  dsal_sort_merge: 'Mergesort',
  dsal_sort_heap: 'Heapsort',
  dsal_sort_counting: 'Countingsort',
  dsal_sort_bucket: 'Bucketsort',
  dsal_graph_bfs: 'Breitensuche (BFS)',
  dsal_graph_dfs: 'Tiefensuche (DFS)',
  dsal_graph_topo: 'Topologische Sortierung',
  dsal_graph_dijkstra: 'Dijkstra',
  dsal_graph_bellmanford: 'Bellman-Ford',
  dsal_graph_prim: 'Prim (Minimalbaum)',
  dsal_graph_kruskal: 'Kruskal (Minimalbaum)',
  dsal_graph_unionfind: 'Union-Find',
  dsal_graph_kosaraju: 'Kosaraju-Sharir',
  dsal_graph_floydwarshall: 'Floyd-Warshall',
  dsal_hash_div_open: 'Hashing: Division + Verkettung',
  dsal_hash_div_linear: 'Hashing: Division + lineare Sondierung',
  dsal_hash_div_quadratic: 'Hashing: Division + quadratische Sondierung',
  dsal_hash_mul_open: 'Hashing: Multiplikation + Verkettung',
  dsal_hash_mul_linear: 'Hashing: Multiplikation + lineare Sondierung',
  dsal_hash_mul_quadratic: 'Hashing: Multiplikation + quadratische Sondierung',
  dsal_opt_knapsack: 'Rucksackproblem (DP)',
  dsal_opt_lcs: 'Längste gemeinsame Teilfolge (DP)',
  dsal_opt_simplex: 'Simplex-Algorithmus',
  datkom_l1_nyquist_shannon: 'Nyquist & Shannon',
  datkom_l1_latency_bdp_dbm: 'Latenz, BDP & Dämpfung (dBm)',
  datkom_l1_cdm: 'Code Division Multiplexing (CDM)',
  datkom_l1_line_codes: 'Leitungscodes (Signalverlauf)',
  datkom_l1_qam: '8-QAM Konstellation & Modulation',
  datkom_l2_bit_stuffing: 'Bit-Stuffing & Entstuffing',
  datkom_l2_char_stuffing: 'Character-Stuffing (STX/ETX/DLE)',
  datkom_l2_crc: 'CRC-Prüfsumme',
  datkom_l2_hamming: 'Hamming-Code',
  datkom_l2_cross_parity: '2D-Kreuzparität',
  datkom_l2_fec_codebook: 'FEC-Codebuch & Hamming-Distanz',
  datkom_l2_per_parity: 'Paketfehlerrate (PER)',
  datkom_l2_arq_efficiency: 'Stop-and-Wait, Sliding-Window & HDLC',
  datkom_l2_saw_ber: 'Stop-and-Wait mit Bitfehlern (BER)',
  datkom_l2_aloha_csma: 'ALOHA, CSMA/CD & Token-Ring',
  datkom_l2_collision_window: 'Kollisionsfenster (ALOHA & CSMA/CD)',
  datkom_l2_stp: 'Spanning Tree Protocol (Switch-Netz)',
  datkom_l3_subnetting: 'IPv4-Subnetting & Longest-Prefix-Match',
  datkom_l3_nat_table: 'NAT-Abbildungstabelle (NAPT)',
  datkom_l3_fragmentation: 'IPv4-Fragmentierung',
  datkom_l3_ip_header_ipv6: 'IPv4-Hex-Header & IPv6-Adressen',
  datkom_l3_pmtud: 'Path MTU Discovery (PMTUD)',
  datkom_l3_distance_vector: 'Distance-Vector-Update (Bellman-Ford)',
  datkom_l3_dv_table: 'Distance-Vector-Routing (Mehrere Runden)',
  datkom_l3_dijkstra_routing: 'Link-State-Routing (Dijkstra-Tabelle)',
  datkom_l3_arp_traceroute: 'ARP-Ablauf & Traceroute',
  datkom_l4_tcp_seq_ack: 'TCP Sequenz- & ACK-Nummern',
  datkom_l4_tcp_flow_control: 'TCP Flusskontrolle (Sliding Window)',
  datkom_l4_checksum: 'Internet-Prüfsumme (UDP/TCP)',
  datkom_flashcards: 'DatKom Karteikarten',
  buk_knowledge: 'BuK Wissensfragen & Definitionen',
  buk_proof_rice: 'Beweise: Satz von Rice & Entscheidbarkeit',
  buk_proof_reductions: 'Beweise: Reduktionen (≤ₘ) & Semi-Entscheidbarkeit',
  buk_proof_tm_ram: 'Beweise: TM, RAM, Kostenmaße & Diagonalisierung',
  buk_proof_loop_while: 'Beweise: LOOP, WHILE, Ackermann & Turing-Mächtigkeit',
  buk_proof_pcp: 'Beweise: PCP & Kontextfreie Grammatiken',
  buk_proof_np_membership: 'Beweise: P, NP, Zertifikate & Cook-Levin',
  buk_proof_np_reductions: 'Beweise: NP-Vollständigkeit & Reduktionen (≤ₚ)',
  buk_proof_classification: 'Beweise: Komplexitäts-Tabellen & Approximation',
};

/**
 * Record a correctly solved task for an authenticated user.
 */
export const solveTask = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: { message: 'Nicht authentifiziert.' } });
    }

    const { taskTypeId, outcome } = req.body;
    if (!taskTypeId) {
      return res.status(400).json({ error: { message: 'Bitte taskTypeId angeben.' } });
    }

    // outcome: "solved" (correct on first try) or "revealed" (solution shown,
    // user self-reported whether they had it right). "skipped" is not recorded.
    const resolvedOutcome =
      outcome === 'revealed' ? 'revealed' : 'solved';
    const selfReportedCorrect = outcome === 'revealed' && req.body.correct === true;
    const resolvedPoints = resolvedOutcome === 'solved' || selfReportedCorrect ? 1 : 0;

    // Auto-create/upsert the TaskType in the DB to ensure constraints match
    const isLinAlg = taskTypeId.startsWith('lin_alg') || taskTypeId.startsWith('calc_');
    const isDSAL = taskTypeId.startsWith('dsal_');
    const isDatkom = taskTypeId.startsWith('datkom_');
    const isBuk = taskTypeId.startsWith('buk_');

    const taskType = await prisma.taskType.upsert({
      where: { id: taskTypeId },
      update: {},
      create: {
        id: taskTypeId,
        name: TASK_TYPE_NAMES[taskTypeId] || 'Aufgabe',
        module: isLinAlg
          ? 'Lineare Algebra'
          : isDSAL
          ? 'Algorithmen & Datenstrukturen'
          : isDatkom
          ? 'Datenkommunikation'
          : isBuk
          ? 'Berechenbarkeit und Komplexität'
          : taskTypeId.startsWith('os')
          ? 'Betriebssysteme'
          : 'Allgemein'
      }
    });

    // Create the SolvedTask record linked to the user
    await prisma.solvedTask.create({
      data: {
        userId: req.user.userId,
        taskTypeId: taskType.id,
        outcome: resolvedOutcome,
        points: resolvedPoints,
      }
    });

    // Count new score for this user (only genuine solves count toward the leaderboard)
    const solvedCount = await prisma.solvedTask.count({
      where: { userId: req.user.userId, outcome: 'solved' }
    });

    res.status(201).json({
      success: true,
      solvedCount
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve the highscore leaderboard list. Supports optional filters ?module=... or ?taskId=...
 */
export const getLeaderboard = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { module, taskId } = req.query;

    // Build the conditional filter clause for solvedTasks
    const solvedTasksWhereClause: any = {};
    if (taskId) {
      solvedTasksWhereClause.taskTypeId = String(taskId);
    } else if (module) {
      solvedTasksWhereClause.taskType = {
        module: String(module)
      };
    }

    // Get all users with filtered solved task counts
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        displayName: true,
        profilePic: true,
        solvedTasks: {
          where: solvedTasksWhereClause,
          select: {
            outcome: true,
            points: true,
            taskType: {
              select: {
                module: true
              }
            }
          }
        }
      }
    });

    // Map details to rank items
    const leaderboard = users.map(user => {
      // Points already encode what counts: genuine solves (outcome "solved")
      // and self-reported-correct reveals (outcome "revealed", correct:true)
      // both carry points = 1. Summing points therefore includes both.
      const solvedCount = user.solvedTasks.reduce((sum, s) => sum + s.points, 0);
      const revealedCount = user.solvedTasks.filter((s) => s.outcome === 'revealed').length;
      const lastSolvedModule = user.solvedTasks
        .filter((s) => s.points > 0)
        .slice(-1)[0]?.taskType.module || 'Keines';
      
      return {
        username: user.username,
        displayName: user.displayName || user.username,
        profilePic: user.profilePic,
        solvedCount,
        revealedCount,
        module: lastSolvedModule,
        isUser: req.user ? req.user.userId === user.id : false
      };
    })
    // For specific leaderboards, filter out users who haven't solved any tasks in that category
    .filter(item => item.solvedCount > 0 || (!taskId && !module))
    .sort((a, b) => b.solvedCount - a.solvedCount);

    res.json(leaderboard);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve the Elo leaderboard. Optional ?module=lin_alg|os|formal_sys|algo_struct
 * selects the per-module Elo column; without it the general `elo` is used.
 */
export const getEloLeaderboard = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { module } = req.query;

    const eloField = (() => {
      switch (String(module || '')) {
        case 'lin_alg': return 'eloLinAlg';
        case 'os': return 'eloOs';
        case 'formal_sys': return 'eloFormalSys';
        case 'algo_struct': return 'eloAlgoStruct';
        default: return 'elo';
      }
    })();

    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        displayName: true,
        profilePic: true,
        elo: true,
        eloLinAlg: true,
        eloOs: true,
        eloFormalSys: true,
        eloAlgoStruct: true,
        duelWins: true,
        duelLosses: true,
      },
    });

    const leaderboard = users
      .map((user) => ({
        username: user.username,
        displayName: user.displayName || user.username,
        profilePic: user.profilePic,
        elo: user[eloField as keyof typeof user] as number,
        eloLinAlg: user.eloLinAlg,
        eloOs: user.eloOs,
        eloFormalSys: user.eloFormalSys,
        eloAlgoStruct: user.eloAlgoStruct,
        duelWins: user.duelWins,
        duelLosses: user.duelLosses,
        isUser: req.user ? req.user.userId === user.id : false,
      }))
      .filter((item) => item.elo > 0 || item.isUser)
      .sort((a, b) => b.elo - a.elo);

    res.json(leaderboard);
  } catch (error) {
    next(error);
  }
};
