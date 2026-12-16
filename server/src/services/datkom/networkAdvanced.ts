import { TaskData, GraphJSON, TaskStep } from '../math/types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

/* -------------------------------------------------------------------------- *
 * 1) NAT-Abbildungstabelle (Übung 7.3 & Tutorium 7.3)                        *
 * -------------------------------------------------------------------------- */

export function generateNatTable(): TaskData {
  const globalIp = `217.160.${randInt(1, 20)}.${randInt(10, 99)}`;
  const usedPorts = [3035, 4193, 5345, 6251];
  const localHosts = [14, 19, 37, 53];
  const remoteIps = [
    `137.226.${randInt(10, 90)}.${randInt(10, 200)}`,
    `137.226.${randInt(10, 90)}.${randInt(10, 200)}`,
    `137.226.${randInt(10, 90)}.${randInt(10, 200)}`,
    `137.226.${randInt(10, 90)}.${randInt(10, 200)}`,
  ];

  const entries = usedPorts.map((port, i) => ({
    localIp: `172.16.1.${localHosts[i]}`,
    localPort: port,
    globalIp,
    globalPort: port,
    dstIp: remoteIps[i],
    dstPort: 80,
  }));

  const tableRows = entries
    .map(
      (e) =>
        `\\text{TCP} & \\texttt{${e.localIp}} & ${e.localPort} & \\texttt{${e.globalIp}} & ${e.globalPort} & \\texttt{${e.dstIp}} & ${e.dstPort}`,
    )
    .join(' \\\\ ');

  const tableLatex =
    `\\begin{array}{c|cc|cc|cc} ` +
    `\\text{Pro.} & \\text{IP lokal} & \\text{Port lok.} & \\text{IP global} & \\text{Port glob.} & \\text{IP Ziel} & \\text{Port Ziel} \\\\ \\hline ` +
    `${tableRows} \\end{array}`;

  // Randomize Step 1 (50% collision -> Nein, 50% free port -> Ja) so it cannot be memorized!
  const step1Collides = randInt(0, 1) === 0;
  const collidingEntry = entries[randInt(0, 1)];
  const step1Port = step1Collides ? collidingEntry.localPort : randInt(6400, 6900);
  const step1DstIp = collidingEntry.dstIp;
  const newLocalIp1 = `172.16.1.${randInt(60, 90)}`;
  const newLocalIp2 = `172.16.1.${randInt(100, 140)}`;
  const freePort = randInt(7000, 9500);
  const reverseEntry = entries[randInt(2, 3)];
  const resolvedGlobalPort1 = step1Collides ? collidingEntry.localPort + 1 : step1Port;

  const steps: TaskStep[] = [
    {
      instruction: `Schritt 1: Rechner ${newLocalIp1} öffnet TCP von Port ${step1Port} an ${step1DstIp}:80. Darf der NAT-Router Port ${step1Port} als globalen Port verwenden? (Ja / Nein)`,
      kind: 'text',
      answer: step1Collides ? 'Nein' : 'Ja',
      annotation: step1Collides
        ? `Nein — globaler Port ${step1Port} ist bereits für ${collidingEntry.localIp}:${collidingEntry.localPort} vergeben; der NAT-Router muss einen freien globalen Port (z. B. ${resolvedGlobalPort1}) wählen.`
        : `Ja — globaler Port ${step1Port} ist in der aktuellen Tabelle noch frei und kann direkt übernommen werden.`,
    },
    {
      instruction: `Schritt 2: Rechner ${newLocalIp2} öffnet TCP von Port ${freePort} an 137.226.78.236:80. Welcher globale Port kann (ohne Kollision) direkt verwendet werden?`,
      kind: 'text',
      answer: String(freePort),
      annotation: `Port ${freePort} ist in der NAT-Tabelle frei und kann 1:1 als globaler Port übernommen werden.`,
    },
    {
      instruction: `Schritt 3: Ein Antwortpaket trifft von ${reverseEntry.dstIp}:80 an ${globalIp}:${reverseEntry.globalPort} ein. An welche lokale IP-Adresse leitet der NAT-Router es weiter?`,
      kind: 'text',
      answer: reverseEntry.localIp,
      annotation: `Rückübersetzung über (${globalIp}, ${reverseEntry.globalPort}) → ${reverseEntry.localIp}:${reverseEntry.localPort}.`,
    },
  ];

  const natSolutionRows = [
    `\\text{TCP} & \\texttt{${newLocalIp1}} & ${step1Port} & \\texttt{${globalIp}} & ${resolvedGlobalPort1}${step1Collides ? '^\\ast' : ''} & \\texttt{${step1DstIp}} & 80`,
    `\\text{TCP} & \\texttt{${newLocalIp2}} & ${freePort} & \\texttt{${globalIp}} & ${freePort} & \\texttt{137.226.78.236} & 80`,
  ].join(' \\\\ ');

  return {
    type: 'datkom_l3_nat_table',
    examTitle: 'Network Address Translation (NAT)',
    mathQuery: tableLatex,
    answer: '',
    steps,
    examTable: {
      caption: 'Ergänzen Sie die NAT-Abbildungstabelle:',
      headers: ['Prot.', 'IP lokal', 'Port lokal', 'IP global', 'Port global', 'IP Ziel', 'Port Ziel'],
      rows: [
        ['', '', '', '', '', '', ''],
        ['', '', '', '', '', '', ''],
      ],
      expectedRows: [
        ['TCP', newLocalIp1, String(step1Port), globalIp, step1Collides ? '*' : String(step1Port), step1DstIp, '80'],
        ['TCP', newLocalIp2, String(freePort), globalIp, String(freePort), '137.226.78.236', '80'],
      ],
    },
    prompt: `In einem lokalen Netz werden Adressen aus dem privaten Adressbereich $\\texttt{172.16.1.0/24}$ verwendet. Es wird NAT-Overloading (NAPT) eingesetzt; die globale Adresse des Routers lautet $\\texttt{${globalIp}}$. Bearbeiten Sie die folgenden Teilaufgaben anhand der aktuellen Abbildungstabelle.`,
    taskList: [
      `1. Port-Kollision für ${newLocalIp1}:${step1Port} prüfen`,
      `2. Globalen Port für ${newLocalIp2}:${freePort} bestimmen`,
      `3. Rückübersetzung für eingehendes Paket an ${globalIp}:${reverseEntry.globalPort}`,
    ],
    explanation: [
      `Bei NAPT muss jedes Tupel $(\\text{IP global}, \\text{Port global})$ eindeutig einer internen Verbindung zugeordnet sein.`,
      `Ergänzte Zeilen der NAT-Tabelle${step1Collides ? ' ($^\\ast$ beliebiger freier globaler Port)' : ''}:`,
      `$$\\begin{array}{c|cc|cc|cc} \\text{Prot.} & \\text{IP lokal} & \\text{Port lok.} & \\text{IP global} & \\text{Port glob.} & \\text{IP Ziel} & \\text{Port Ziel} \\\\ \\hline ${natSolutionRows} \\end{array}$$`,
      `Das eingehende Antwortpaket an $\\texttt{${globalIp}}:${reverseEntry.globalPort}$ wird anhand der Tabelle an $\\texttt{${reverseEntry.localIp}}:${reverseEntry.localPort}$ weitergeleitet.`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 2) Visual Path MTU Discovery (PMTUD) auf Netzwerkgraph (Übung 8.2)         *
 * -------------------------------------------------------------------------- */

export function generatePathMtuDiscovery(): TaskData {
  // 5-node network A, B, C, D, E like Übung 8.2
  const vertices = ['A', 'B', 'C', 'D', 'E'];
  const layout = [
    { vertex: 'A', x: 0.12, y: 0.30 },
    { vertex: 'B', x: 0.50, y: 0.16 },
    { vertex: 'C', x: 0.88, y: 0.30 },
    { vertex: 'E', x: 0.50, y: 0.82 },
    { vertex: 'D', x: 0.88, y: 0.82 },
  ];

  // Build 6 edges with distinct latencies so the shortest path A -> D is unique!
  const lAB = pick([10, 15, 20]);
  const lBC = pick([20, 25, 30]);
  const lCD = pick([15, 20, 30]);
  const lAE = pick([25, 30, 35]);
  const lBE = pick([10, 15, 20]);
  const lED = pick([40, 55, 70, 80]);

  const mAB = pick([1400, 1500, 2000]);
  const mBC = pick([1500, 2000, 2500]);
  const mCD = pick([900, 1000, 1280]);
  const mAE = pick([500, 600, 800]);
  const mBE = pick([900, 1100, 1300]);
  const mED = pick([700, 800, 1280]);

  const rawEdges = [
    { from: 'A', to: 'B', lat: lAB, mtu: mAB },
    { from: 'B', to: 'C', lat: lBC, mtu: mBC },
    { from: 'C', to: 'D', lat: lCD, mtu: mCD },
    { from: 'A', to: 'E', lat: lAE, mtu: mAE },
    { from: 'B', to: 'E', lat: lBE, mtu: mBE },
    { from: 'E', to: 'D', lat: lED, mtu: mED },
  ];

  // Evaluate all simple paths A -> D
  const paths: { nodes: string[]; lat: number; mtu: number }[] = [
    { nodes: ['A', 'B', 'C', 'D'], lat: lAB + lBC + lCD, mtu: Math.min(mAB, mBC, mCD) },
    { nodes: ['A', 'E', 'D'], lat: lAE + lED, mtu: Math.min(mAE, mED) },
    { nodes: ['A', 'B', 'E', 'D'], lat: lAB + lBE + lED, mtu: Math.min(mAB, mBE, mED) },
    { nodes: ['A', 'E', 'B', 'C', 'D'], lat: lAE + lBE + lBC + lCD, mtu: Math.min(mAE, mBE, mBC, mCD) },
  ];
  paths.sort((a, b) => a.lat - b.lat);

  // Ensure strictly unique shortest path
  if (paths[0].lat === paths[1].lat) {
    rawEdges[5].lat += 15; // bump E-D
    paths.forEach((p) => {
      if (p.nodes.includes('E') && p.nodes[p.nodes.length - 1] === 'D' && p.nodes[p.nodes.length - 2] === 'E') {
        p.lat += 15;
      }
    });
    paths.sort((a, b) => a.lat - b.lat);
  }
  const best = paths[0];

  const graph: GraphJSON = {
    directed: false,
    vertices,
    edges: rawEdges.map((e) => ({
      from: e.from,
      to: e.to,
      weight: e.lat,
      label: `${e.lat}ms, ${e.mtu}B`,
    })),
    layout,
  };

  const steps: TaskStep[] = [
    {
      instruction: 'Schritt 1: Bestimmen Sie die minimalen Gesamt-Latenzkosten (in ms) auf dem kürzesten Pfad von A nach D.',
      kind: 'text',
      answer: String(best.lat),
      annotation: `Kürzester Pfad: ${best.nodes.join(' → ')} mit Gesamtlatenz ${best.lat} ms.`,
    },
    {
      instruction: 'Schritt 2: Geben Sie den kürzesten Pfad von A nach D an (Knoten mit Bindestrich, z. B. A-B-C-D).',
      kind: 'text',
      answer: best.nodes.join('-'),
      annotation: `Pfad: ${best.nodes.join('-')}.`,
    },
    {
      instruction: 'Schritt 3: Welche Path MTU (in Byte) ermittelt Knoten A mittels Path MTU Discovery auf diesem Pfad?',
      kind: 'text',
      answer: String(best.mtu),
      annotation: `Path MTU = Minimum aller Link-MTUs entlang ${best.nodes.join('-')} = ${best.mtu} Byte.`,
    },
  ];

  return {
    type: 'datkom_l3_pmtud',
    examTitle: 'Path MTU Discovery (PMTUD)',
    mathQuery: `\\text{Kantenbeschriftung: } (\\text{Latenz [ms]},\\; \\text{MTU [Byte]}), \\quad \\text{Quelle: } A,\\; \\text{Ziel: } D`,
    answer: '',
    graph,
    steps,
    prompt: `Knoten $A$ möchte per IPv6 Pakete an Knoten $D$ senden und nutzt **Path MTU Discovery (PMTUD)** auf dem latenzminimalen Pfad. Bestimmen Sie den kürzesten Pfad und die ermittelte Path MTU.`,
    taskList: [
      '1. Minimale Gesamtlatenz von A nach D berechnen',
      '2. Kürzesten Pfad von A nach D angeben',
      '3. Ermittelte Path MTU (Minimum der Link-MTUs) bestimmen',
    ],
    explanation: [
      `Vergleich der Pfade von $A$ nach $D$:`,
      ...paths.map(
        (p) =>
          `Pfad $${p.nodes.join(' \\to ')}$: Latenz $= ${p.lat}\\,\\text{ms}$, Flaschenhals-MTU $= ${p.mtu}\\,\\text{Byte}$.`,
      ),
      `Der latenzminimale Pfad ist **${best.nodes.join('-')}** ($${best.lat}\\,\\text{ms}$). Die ermittelte Path MTU ist das Minimum der Link-MTUs auf diesem Pfad: **$${best.mtu}\\,\\text{Byte}$**.`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 3) Visual Multi-Round Distance-Vector-Routing Tabelle (Übung 8.4)          *
 * -------------------------------------------------------------------------- */

export function generateDvMultiRoundTable(): TaskData {
  // 6-router 2x3 grid A, B, C (bottom) and D, E, F (top) — exact structure of Übung 8.4!
  const vertices = ['A', 'B', 'C', 'D', 'E', 'F'];
  const layout = [
    { vertex: 'D', x: 0.14, y: 0.2 },
    { vertex: 'E', x: 0.50, y: 0.2 },
    { vertex: 'F', x: 0.86, y: 0.2 },
    { vertex: 'A', x: 0.14, y: 0.8 },
    { vertex: 'B', x: 0.50, y: 0.8 },
    { vertex: 'C', x: 0.86, y: 0.8 },
  ];

  // 7 edges like Übung 8.4: D-E, E-F, A-B, B-C, A-D, B-E, C-F (+ optional diagonal B-F or B-D)
  const rawEdges: { from: string; to: string; weight: number }[] = [
    { from: 'D', to: 'E', weight: randInt(1, 5) },
    { from: 'E', to: 'F', weight: randInt(4, 12) },
    { from: 'A', to: 'B', weight: randInt(6, 14) },
    { from: 'B', to: 'C', weight: randInt(6, 15) },
    { from: 'A', to: 'D', weight: randInt(8, 18) },
    { from: 'B', to: 'E', weight: randInt(3, 11) },
    { from: 'C', to: 'F', weight: randInt(5, 14) },
  ];

  const graph: GraphJSON = {
    directed: false,
    vertices,
    edges: rawEdges,
    layout,
  };

  // Build adjacency map
  const adj: Record<string, { to: string; w: number }[]> = {};
  for (const v of vertices) adj[v] = [];
  for (const e of rawEdges) {
    adj[e.from].push({ to: e.to, w: e.weight });
    adj[e.to].push({ to: e.from, w: e.weight });
  }

  // Synchronous Bellman-Ford rounds: round 0 (init), round 1, round 2, round 3
  type Table = Record<string, Record<string, { hop: string; cost: number }>>;
  const rounds: Table[] = [];

  // Round 0: direct neighbors only
  const r0: Table = {};
  for (const u of vertices) {
    r0[u] = {};
    for (const v of vertices) {
      if (u === v) r0[u][v] = { hop: '-', cost: 0 };
      else r0[u][v] = { hop: '-', cost: Infinity };
    }
    for (const nb of adj[u]) {
      r0[u][nb.to] = { hop: nb.to, cost: nb.w };
    }
  }
  rounds.push(r0);

  for (let r = 1; r <= 3; r++) {
    const prev = rounds[r - 1];
    const next: Table = {};
    for (const u of vertices) {
      next[u] = {};
      for (const dst of vertices) {
        if (u === dst) {
          next[u][dst] = { hop: '-', cost: 0 };
          continue;
        }
        let best = { ...prev[u][dst] };
        for (const nb of adj[u]) {
          const candCost = nb.w + prev[nb.to][dst].cost;
          if (candCost < best.cost) {
            best = { hop: nb.to, cost: candCost };
          }
        }
        next[u][dst] = best;
      }
    }
    rounds.push(next);
  }

  // Format a row of router A for a given round
  const fmtRow = (tbl: Table, u: string) =>
    vertices
      .map((v) => {
        const entry = tbl[u][v];
        if (u === v) return '-';
        return entry.cost === Infinity ? '\\infty' : `(${entry.hop},${entry.cost})`;
      })
      .join(' & ');

  // Check if round 2 is already identical to round 3 (stable)
  const isStableAtR2 = vertices.every((u) =>
    vertices.every((v) => rounds[2][u][v].cost === rounds[3][u][v].cost),
  );

  const steps: TaskStep[] = [
    {
      instruction: 'Schritt 1 (Runde 1): Welche Kosten kennt Router A nach dem 1. Austausch für Ziel E?',
      kind: 'text',
      answer: String(rounds[1]['A']['E'].cost),
      annotation: `Nach Runde 1: A → E via ${rounds[1]['A']['E'].hop} mit Kosten ${rounds[1]['A']['E'].cost}.`,
    },
    {
      instruction: 'Schritt 2 (Runde 1): Welche Kosten kennt Router A nach dem 1. Austausch für Ziel C?',
      kind: 'text',
      answer: String(rounds[1]['A']['C'].cost),
      annotation: `Nach Runde 1: A → C via ${rounds[1]['A']['C'].hop} mit Kosten ${rounds[1]['A']['C'].cost}.`,
    },
    {
      instruction: 'Schritt 3 (Runde 2): Welche Kosten kennt Router A nach dem 2. Austausch für Ziel F?',
      kind: 'text',
      answer: String(rounds[2]['A']['F'].cost),
      annotation: `Nach Runde 2: A → F via ${rounds[2]['A']['F'].hop} mit Kosten ${rounds[2]['A']['F'].cost}.`,
    },
    {
      instruction: 'Schritt 4: Über welchen Next Hop routet Router A nach Runde 2 zum Ziel F?',
      kind: 'text',
      answer: rounds[2]['A']['F'].hop,
      annotation: `Next Hop von A zu F ist ${rounds[2]['A']['F'].hop}.`,
    },
  ];

  const initRowA = vertices.map((v) => {
    if (v === 'A') return '–';
    const entry = rounds[0]['A'][v];
    return entry.cost === Infinity ? '∞' : `(${entry.hop}, ${entry.cost})`;
  });

  return {
    type: 'datkom_l3_dv_table',
    examTitle: 'Distance-Vector-Routing',
    mathQuery: `\\text{Synchrones Distance-Vector-Routing (Runde 0 = Init, Runde 1, Runde 2)}`,
    answer: '',
    graph,
    steps,
    examTable: {
      caption: 'Weiterleitungstabelle von Router A (Format: (Next Hop, Kosten)):',
      headers: ['Runde', ...vertices],
      rows: [
        ['0 (Init)', ...initRowA],
        ['1', '', '', '', '', '', ''],
        ['2', '', '', '', '', '', ''],
      ],
      expectedRows: [
        [null, ...vertices.map(() => null)],
        [
          null,
          ...vertices.map((v) => {
            if (v === 'A') return '–';
            const entry = rounds[1]['A'][v];
            return entry.cost === Infinity ? '∞' : `(${entry.hop}, ${entry.cost})`;
          }),
        ],
        [
          null,
          ...vertices.map((v) => {
            if (v === 'A') return '–';
            const entry = rounds[2]['A'][v];
            return entry.cost === Infinity ? '∞' : `(${entry.hop}, ${entry.cost})`;
          }),
        ],
      ],
    },
    prompt: `Alle 6 Router starten gleichzeitig und tauschen synchron ihre Abstandsvektoren mit direkten Nachbarn aus. Verfolgen Sie die Weiterleitungstabelle von **Router A** über die ersten beiden Austauschrunden.`,
    taskList: [
      '1. Kosten A → E nach Runde 1 bestimmen',
      '2. Kosten A → C nach Runde 1 bestimmen',
      '3. Kosten A → F nach Runde 2 bestimmen',
      '4. Next Hop von A zu F nach Runde 2 angeben',
    ],
    explanation: [
      `Zeile von Router A über die Runden:`,
      `$$\\begin{array}{c|cccccc} \\text{Runde} & A & B & C & D & E & F \\\\ \\hline 0\\,(\\text{Init}) & ${fmtRow(rounds[0], 'A')} \\\\ 1 & ${fmtRow(rounds[1], 'A')} \\\\ 2 & ${fmtRow(rounds[2], 'A')} \\end{array}$$`,
      `Begründung Runde 1 $\\to$ Runde 2: In Runde 1 erfahren die direkten Nachbarn $B$ und $D$ von ihren Nachbarn ($C$ bzw. $E$) den Pfad zu $F$ ($D_B(F) = ${rounds[1]['B']['F'].cost}$ über ${rounds[1]['B']['F'].hop}$, $D_D(F) = ${rounds[1]['D']['F'].cost}$ über ${rounds[1]['D']['F'].hop}$).`,
      `In Runde 2 addiert $A$ seine Link-Kosten $c(A,B)$ bzw. $c(A,D)$ und wählt das Minimum: $D_A(F) = ${rounds[2]['A']['F'].cost}$ über Next Hop **${rounds[2]['A']['F'].hop}**.`,
      `Die Tabellen nach Runde 2 sind ${isStableAtR2 ? 'bereits stabil (keine weiteren Änderungen in Runde 3)' : 'noch nicht vollständig konvergiert (Runde 3 verbessert noch mindestens einen Eintrag)'}.`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 4) Visual Link-State-Routing: Dijkstra-Tabelle (Tutorium 8.4)              *
 * -------------------------------------------------------------------------- */

export function generateDijkstraRouting(): TaskData {
  // 6-router graph A..F
  const vertices = ['A', 'B', 'C', 'D', 'E', 'F'];
  const layout = [
    { vertex: 'A', x: 0.12, y: 0.50 },
    { vertex: 'B', x: 0.42, y: 0.16 },
    { vertex: 'D', x: 0.42, y: 0.84 },
    { vertex: 'C', x: 0.72, y: 0.16 },
    { vertex: 'E', x: 0.72, y: 0.84 },
    { vertex: 'F', x: 0.92, y: 0.50 },
  ];

  const rawEdges = [
    { from: 'A', to: 'B', weight: randInt(2, 8) },
    { from: 'A', to: 'D', weight: randInt(1, 6) },
    { from: 'B', to: 'D', weight: randInt(1, 5) },
    { from: 'B', to: 'C', weight: randInt(3, 9) },
    { from: 'B', to: 'E', weight: randInt(2, 7) },
    { from: 'D', to: 'E', weight: randInt(2, 8) },
    { from: 'C', to: 'E', weight: randInt(1, 5) },
    { from: 'C', to: 'F', weight: randInt(2, 8) },
    { from: 'E', to: 'F', weight: randInt(2, 9) },
  ];

  const graph: GraphJSON = {
    directed: false,
    vertices,
    edges: rawEdges,
    layout,
  };

  // Run Dijkstra from A
  const adj: Record<string, { to: string; w: number }[]> = {};
  for (const v of vertices) adj[v] = [];
  for (const e of rawEdges) {
    adj[e.from].push({ to: e.to, w: e.weight });
    adj[e.to].push({ to: e.from, w: e.weight });
  }

  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  for (const v of vertices) {
    dist[v] = v === 'A' ? 0 : Infinity;
    prev[v] = null;
  }

  const visited = new Set<string>();
  const order: string[] = [];
  // Store column-by-column snapshots so the solution table has the EXACT same orientation
  // as the fill-in examTable (rows = Router A..F, columns = Step 0..5, working node bolded).
  const stepColumns: Record<string, string>[] = [];
  const plainColumns: Record<string, string>[] = [];

  // Step 0: Initial state before relaxing A
  const col0: Record<string, string> = {};
  const plainCol0: Record<string, string> = {};
  for (const v of vertices) {
    col0[v] = v === 'A' ? '\\mathbf{0,-}' : '\\infty';
    plainCol0[v] = v === 'A' ? '0, –' : '∞';
  }
  stepColumns.push(col0);
  plainColumns.push(plainCol0);

  while (visited.size < vertices.length) {
    let u: string | null = null;
    for (const v of vertices) {
      if (visited.has(v)) continue;
      if (u === null || dist[v] < dist[u] || (dist[v] === dist[u] && v < u)) {
        u = v;
      }
    }
    if (u === null || dist[u] === Infinity) break;
    visited.add(u);
    order.push(u);

    for (const nb of adj[u]) {
      if (visited.has(nb.to)) continue;
      const cand = dist[u] + nb.w;
      if (cand < dist[nb.to]) {
        dist[nb.to] = cand;
        prev[nb.to] = u;
      }
    }

    if (visited.size < vertices.length) {
      // Find next working node to bold in this column
      let nextU: string | null = null;
      for (const v of vertices) {
        if (visited.has(v)) continue;
        if (nextU === null || dist[v] < dist[nextU] || (dist[v] === dist[nextU] && v < nextU)) {
          nextU = v;
        }
      }
      const col: Record<string, string> = {};
      const plainCol: Record<string, string> = {};
      for (const v of vertices) {
        if (visited.has(v)) {
          col[v] = '\\cdot';
          plainCol[v] = '·';
        } else if (dist[v] === Infinity) {
          col[v] = '\\infty';
          plainCol[v] = '∞';
        } else {
          const cell = `${dist[v]},\\,${prev[v] ?? '-'}`;
          col[v] = v === nextU ? `\\mathbf{${cell}}` : cell;
          plainCol[v] = `${dist[v]}, ${prev[v] ?? '–'}`;
        }
      }
      stepColumns.push(col);
      plainColumns.push(plainCol);
    }
  }

  const dijkstraRowsLatex = vertices
    .map((v) => `${v} & ${stepColumns.map((col) => col[v]).join(' & ')}`)
    .join(' \\\\ ');

  // Reconstruct shortest path A -> F and first hop from A
  const pathToF: string[] = [];
  let cur: string | null = 'F';
  while (cur) {
    pathToF.unshift(cur);
    cur = prev[cur];
  }
  const nextHopToF = pathToF[1];

  const steps: TaskStep[] = [
    {
      instruction: 'Schritt 1: Welcher Knoten wird im Dijkstra-Algorithmus (Start A) als zweiter Arbeitsknoten (direkt nach A) fixiert?',
      kind: 'text',
      answer: order[1],
      annotation: `Nach A wird ${order[1]} mit Kosten ${dist[order[1]]} fixiert.`,
    },
    {
      instruction: 'Schritt 2: Bestimmen Sie die minimalen Pfadkosten von A nach E.',
      kind: 'text',
      answer: String(dist['E']),
      annotation: `d(A, E) = ${dist['E']} (Vorgänger: ${prev['E']}).`,
    },
    {
      instruction: 'Schritt 3: Bestimmen Sie die minimalen Pfadkosten von A nach F.',
      kind: 'text',
      answer: String(dist['F']),
      annotation: `d(A, F) = ${dist['F']} über Pfad ${pathToF.join('-')}.`,
    },
    {
      instruction: 'Schritt 4: Welchen Next Hop trägt Router A für das Ziel F in seine Weiterleitungstabelle ein?',
      kind: 'text',
      answer: nextHopToF,
      annotation: `Kürzester Pfad ist ${pathToF.join('-')} → Next Hop von A ist ${nextHopToF}.`,
    },
  ];

  return {
    type: 'datkom_l3_dijkstra_routing',
    examTitle: 'Dijkstra-Algorithmus',
    mathQuery: '',
    answer: '',
    graph,
    steps,
    examTable: {
      caption: 'Ergänzen Sie die Tabelle mit Einträgen der Form Kosten, Vorgänger und markieren Sie den jeweiligen Arbeitsknoten:',
      headers: ['Router', '0', '1', '2', '3', '4', '5'],
      rows: vertices.map((v) => [v, v === 'A' ? '0, –' : '∞', '', '', '', '', '']),
      expectedRows: vertices.map((v) => [
        null,
        null,
        ...plainColumns.slice(1).map((col) => col[v]),
      ]),
    },
    prompt: `Berechnen Sie mit dem **Dijkstra-Algorithmus** die kürzesten Pfade ab Router $A$ im dargestellten Netzwerk (bei gleichen Kosten wählen Sie den alphabetisch ersten Arbeitsknoten).`,
    taskList: [
      '1. Zweiten fixierten Arbeitsknoten nach A bestimmen',
      '2. Minimale Kosten von A nach E berechnen',
      '3. Minimale Kosten von A nach F berechnen',
      '4. Next Hop von A für Ziel F angeben',
    ],
    explanation: [
      `Vollständige Dijkstra-Tabelle (Router als Zeilen, Schritte $0$–$5$ als Spalten; **fett** = gewählter Arbeitsknoten):`,
      `$$\\begin{array}{c|cccccc} \\text{Router} & 0 & 1 & 2 & 3 & 4 & 5 \\\\ \\hline ${dijkstraRowsLatex} \\end{array}$$`,
      `Fixierungsreihenfolge: $${order.join(' \\to ')}$.`,
      `Kürzester Pfad von $A$ nach $F$: **$${pathToF.join(' \\to ')}$** mit Kosten **$${dist['F']}$** (Next Hop für $A$: **${nextHopToF}**).`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 5) Visual Multi-Router ARP & Traceroute (Übung 7.5 & 7.6)                  *
 * -------------------------------------------------------------------------- */

export function generateArpTraceroute(): TaskData {
  // Linear topology A -- R1 -- R2 (-- R3) -- B
  const numRouters = pick([2, 3]);
  const routers = Array.from({ length: numRouters }, (_, i) => `R${i + 1}`);
  const vertices = ['A', ...routers, 'B'];

  const layout = vertices.map((v, i) => ({
    vertex: v,
    x: 0.08 + (i / (vertices.length - 1)) * 0.84,
    y: 0.5,
  }));

  const edges = [];
  for (let i = 0; i < vertices.length - 1; i++) {
    edges.push({
      from: vertices[i],
      to: vertices[i + 1],
      label: `Subnetz ${i + 1}`,
    });
  }

  const graph: GraphJSON = {
    directed: false,
    nodeShape: 'box',
    vertices,
    edges,
    layout,
  };

  const variant = randInt(0, 1);

  if (variant === 0) {
    // Traceroute from A to B (Übung 7.6) — randomize queried TTL (1..probeCount, including destination B!)
    const probeCount = numRouters + 1;
    const queriedTtl = randInt(1, probeCount);
    const responder = queriedTtl <= numRouters ? `R${queriedTtl}` : 'B';
    const isDest = responder === 'B';
    const expectedIcmp = isDest ? 'Port Unreachable' : 'Time Exceeded';

    const steps: TaskStep[] = [
      {
        instruction: `Schritt 1: Rechner A startet traceroute zu B (1 Probe pro Hop). Wie viele Probes sendet A insgesamt, bis B erreicht wird?`,
        kind: 'text',
        answer: String(probeCount),
        annotation: `TTL = 1..${numRouters} treffen die Router ${routers.join(', ')}; TTL = ${probeCount} erreicht Ziel B → insgesamt ${probeCount} Probes.`,
      },
      {
        instruction: `Schritt 2: Welcher Knoten antwortet auf die Probe mit TTL = ${queriedTtl}?`,
        kind: 'text',
        answer: responder,
        annotation: isDest
          ? `Alle ${numRouters} Router leiten das Paket weiter; mit TTL = ${queriedTtl} erreicht die Probe schließlich Ziel B.`
          : `Nach ${queriedTtl} Hop(s) fällt TTL bei ${responder} auf 0, sodass ${responder} antwortet.`,
      },
      {
        instruction: `Schritt 3: Welchen ICMP-Nachrichtentyp sendet ${responder} bei dieser UDP-Traceroute-Probe zurück? (Time Exceeded / Port Unreachable)`,
        kind: 'text',
        answer: expectedIcmp,
        annotation: isDest
          ? `Das Zielsystem B antwortet auf eine UDP-Traceroute-Probe mit „ICMP Port Unreachable“.`
          : `Router senden bei TTL = 0 immer „ICMP Time Exceeded“ zurück.`,
      },
    ];

    return {
      type: 'datkom_l3_arp_traceroute',
      examTitle: 'Traceroute & ICMP',
      mathQuery: '',
      answer: '',
      graph,
      steps,
      prompt: `Rechner $A$ führt **traceroute** zum Zielrechner $B$ über die dargestellte Router-Kette aus (1 Probe pro Hop). Analysieren Sie die gesendeten TTL-Werte und ICMP-Antworten.`,
      taskList: [
        '1. Gesamtzahl der benötigten Probes bestimmen',
        `2. Antwortenden Knoten für TTL = ${queriedTtl} bestimmen`,
        `3. ICMP-Antworttyp von ${responder} angeben`,
      ],
      explanation: [
        ...routers.map(
          (r, i) => `Probe mit $\\text{TTL} = ${i + 1}$: erreicht **${r}** ($\\text{TTL} \\to 0$) $\\Rightarrow$ ${r} sendet **ICMP Time Exceeded** an $A$.`,
        ),
        `Probe mit $\\text{TTL} = ${probeCount}$: erreicht Ziel **B** $\\Rightarrow$ B sendet **ICMP Port Unreachable** (UDP) an $A$.`,
      ],
    };
  }

  // Variant 1: ARP over multiple routers with empty ARP caches (Übung 7.5) — randomized questions
  const numLinks = vertices.length - 1;
  const totalArpRequests = numLinks;
  const askMacChanges = randInt(0, 1) === 1;
  const askHopIdx = randInt(0, 1); // 0 -> A asks for R1, 1 -> R1 asks for R2
  const arpSender = vertices[askHopIdx];
  const arpTarget = vertices[askHopIdx + 1];

  const steps: TaskStep[] = [
    {
      instruction: `Schritt 1: Alle ARP-Caches sind leer und A sendet ein IP-Paket an B. Nach der MAC-Adresse welches Knotens fragt ${arpSender} in seinem ARP-Request?`,
      kind: 'text',
      answer: arpTarget,
      annotation: `${arpSender} fragt per ARP nach dem nächsten Hop im selben Subnetz: ${arpTarget}.`,
    },
    {
      instruction: `Schritt 2: Wie viele ARP-Requests werden insgesamt im Netzwerk gesendet, bis das IP-Paket bei B ankommt?`,
      kind: 'text',
      answer: String(totalArpRequests),
      annotation: `Auf jedem der ${numLinks} Links (${vertices.slice(0, -1).map((v, i) => `${v}→${vertices[i + 1]}`).join(', ')}) ist bei leeren Caches genau ein ARP-Request nötig.`,
    },
    {
      instruction: askMacChanges
        ? `Schritt 3: Ändert sich die Ziel-MAC-Adresse im Ethernet-Rahmen beim Weiterleiten durch R1? (Ja / Nein)`
        : `Schritt 3: Ändert sich die Ziel-IP-Adresse im IP-Header beim Weiterleiten durch R1? (Ja / Nein)`,
      kind: 'text',
      answer: askMacChanges ? 'Ja' : 'Nein',
      annotation: askMacChanges
        ? `Ja! Layer-2-MAC-Adressen wechseln auf jedem Hop (Subnetz); nur die IP-Adressen bleiben Ende-zu-Ende konstant.`
        : `Nein! Quell- und Ziel-IP bleiben Ende-zu-Ende (A → B) unverändert; nur die Layer-2-MAC-Adressen wechseln an jedem Hop.`,
    },
  ];

  return {
    type: 'datkom_l3_arp_traceroute',
    examTitle: 'ARP & Weiterleitung',
    mathQuery: '',
    answer: '',
    graph,
    steps,
    prompt: `Endsystem $A$ sendet ein IPv4-Paket an Endsystem $B$ über die dargestellte Router-Kette. Alle ARP-Caches sind anfangs leer. Bestimmen Sie den **ARP- und Weiterleitungsablauf**.`,
    taskList: [
      '1. Ziel des ersten ARP-Requests von A bestimmen',
      '2. Gesamtanzahl der ARP-Requests bis zur Zustellung an B',
      '3. Verhalten der Ziel-IP-Adresse an den Routern prüfen',
    ],
    explanation: [
      `Auf jedem der $${numLinks}$ Links zwischen zwei benachbarten Knoten erfolgt bei leerem ARP-Cache ein ARP-Request (Broadcast) + ARP-Reply (Unicast), bevor der Ethernet-Rahmen mit dem IP-Paket weitergeleitet wird:`,
      ...vertices.slice(0, -1).map(
        (v, i) => `Link ${i + 1}: **${v}** fragt per ARP nach **${vertices[i + 1]}** $\\to$ Reply $\\to$ Data-Frame (${v} $\\to$ ${vertices[i + 1]}).`,
      ),
      `Wichtig: Die **IP-Adressen** ($A \\to B$) bleiben Ende-zu-Ende konstant, während sich die **MAC-Adressen** auf jedem Link ändern.`,
    ],
  };
}
