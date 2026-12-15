import { TaskData, GraphJSON, TaskStep } from '../math/types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function roundTo(val: number, decimals: number): string {
  const f = Math.pow(10, decimals);
  const rounded = Math.round(val * f) / f;
  return decimals === 0 ? String(Math.round(rounded)) : rounded.toFixed(decimals);
}

/* -------------------------------------------------------------------------- *
 * 1) Character-Stuffing mit STX / ETX / DLE (Übung 3.1b)                     *
 * -------------------------------------------------------------------------- */

export function generateCharStuffing(): TaskData {
  // Alphabet A, B, C, D where C = DLE, D = Flag (STX/ETX)
  const dleCode = '11111000';
  const flagCode = '01111110';
  const codeA = '01001011';
  const codeB = '11110100';

  const alphabet = ['A', 'B', 'C', 'D'] as const;
  // Build a 5-character message guaranteed to contain at least one C (DLE) and one D (Flag)
  const msgChars: string[] = ['C', 'D', pick(alphabet), pick(alphabet), pick(alphabet)];
  for (let i = msgChars.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [msgChars[i], msgChars[j]] = [msgChars[j], msgChars[i]];
  }

  // Character-Stuffing frame: DLE STX <stuffed payload> DLE ETX
  // Inside payload: every DLE (C) is doubled -> DLE DLE (C C).
  // Note: In Prof. Wehrle's lecture, STX/ETX only take effect when preceded by DLE,
  // so only DLE inside the payload must be doubled!
  const stuffedPayload: string[] = [];
  for (const ch of msgChars) {
    if (ch === 'C') {
      stuffedPayload.push('DLE', 'DLE');
    } else {
      stuffedPayload.push(ch);
    }
  }
  const fullFrameTokens = ['DLE', 'STX', ...stuffedPayload, 'DLE', 'ETX'];
  const answerStr = fullFrameTokens.join(' ');

  return {
    type: 'datkom_l2_char_stuffing',
    mathQuery:
      `\\begin{array}{c|c} \\text{Zeichen} & \\text{Codierung} \\\\ \\hline ` +
      `A & \\texttt{${codeA}} \\\\ B & \\texttt{${codeB}} \\\\ ` +
      `C\\;(=\\text{DLE}) & \\texttt{${dleCode}} \\\\ D\\;(=\\text{STX/ETX}) & \\texttt{${flagCode}} \\end{array}` +
      `\\qquad \\text{Nachricht: } \\texttt{${msgChars.join(' ')}}`,
    answer: answerStr,
    prompt: `Führe **Character-Stuffing** (Rahmenbegrenzung durch $\\text{DLE STX}$ am Anfang und $\\text{DLE ETX}$ am Ende) für die gegebene Zeichenfolge durch. Gib die vollständige gesendete Zeichenfolge in symbolischer Form (mit $\\text{DLE}, \\text{STX}, \\text{ETX}, A, B, D$) an.`,
    inputHint: 'Symbolfolge mit Leerzeichen (z.B. DLE STX A B DLE DLE D DLE ETX).',
    explanation: [
      `Rahmenstart ist $\\text{DLE STX}$, Rahmenende ist $\\text{DLE ETX}$.`,
      `Da $C$ dieselbe Bitfolge wie $\\text{DLE}$ besitzt, wird jedes $C$ in den Nutzdaten durch $\\text{DLE DLE}$ maskiert.`,
      `Das Zeichen $D$ ($= \\text{STX/ETX}$) muss im Nutzdatenstrom **nicht** verdoppelt werden, da ein Steuerzeichen nur nach vorangehendem $\\text{DLE}$ als solches interpretiert wird.`,
      `Vollständiger Rahmen: $$\\text{${answerStr}}$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 2) 2D-Kreuzparität: Berechnung & 1-Bit-Fehlerlokalisierung (Übung 3.5)     *
 * -------------------------------------------------------------------------- */

export function generateCrossParity(): TaskData {
  const rows = 4;
  const cols = 4;
  const mat: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => randInt(0, 1)),
  );
  const rowPar = mat.map((r) => r.reduce((a, b) => a ^ b, 0));
  const colPar = Array.from({ length: cols }, (_, c) =>
    mat.reduce((acc, r) => acc ^ r[c], 0),
  );
  const totalPar = rowPar.reduce((a, b) => a ^ b, 0);

  const variant = randInt(0, 1);

  if (variant === 0) {
    // Flip 1 data bit and ask for the corrupted position (row, col), 1-indexed
    const errR = randInt(0, rows - 1);
    const errC = randInt(0, cols - 1);
    const rxMat = mat.map((r) => r.slice());
    rxMat[errR][errC] ^= 1;

    const latexRows = rxMat
      .map((r, i) => `${r.join(' & ')} & ${rowPar[i]}`)
      .join(' \\\\ ');
    const lastRow = `${colPar.join(' & ')} & ${totalPar}`;

    return {
      type: 'datkom_l2_cross_parity',
      mathQuery: `\\begin{array}{cccc|c} ${latexRows} \\\\ \\hline ${lastRow} \\end{array}`,
      answer: `${errR + 1},${errC + 1}`,
      prompt: `Du empfängst eine mit **gerader 2D-Kreuzparität** gesicherte $4\\times 4$-Datenmatrix (rechte Spalte = Zeilenparität, untere Zeile = Spaltenparität). Genau ein Datenbit wurde gekippt. Gib die 1-basierte Position **(Zeile, Spalte)** des fehlerhaften Bits an.`,
      inputHint: 'Format: Zeile,Spalte (z.B. 2,3).',
      explanation: [
        `Wir prüfen die Parität (Anzahl der Einsen mod 2) jeder Zeile und jeder Spalte:`,
        `In **Zeile ${errR + 1}** ist die Anzahl der Einsen (inkl. Zeilenparitätsbit ${rowPar[errR]}) ungerade $\\Rightarrow$ Fehler in Zeile $${errR + 1}$.`,
        `In **Spalte ${errC + 1}** ist die Anzahl der Einsen (inkl. Spaltenparitätsbit ${colPar[errC]}) ungerade $\\Rightarrow$ Fehler in Spalte $${errC + 1}$.`,
        `Schnittpunkt: Fehlerhaftes Bit an Position **$(${errR + 1}, ${errC + 1})$** (korrigierter Wert: $${mat[errR][errC]}$).`,
      ],
    };
  }

  // Variant 1: Compute the column parity bits (4 bits + overall parity bit = 5 bits)
  const latexRows = mat.map((r) => r.join(' & ')).join(' \\\\ ');
  const ansBits = colPar.join('') + String(totalPar);

  return {
    type: 'datkom_l2_cross_parity',
    mathQuery: `\\begin{array}{cccc} ${latexRows} \\end{array}`,
    answer: ansBits,
    prompt: `Berechne für die gegebene $4\\times 4$-Datenmatrix die **gerade 2D-Kreuzparität**. Gib die **untere Paritätszeile** (4 Spaltenparitätsbits + 1 Gesamtparitätsbit rechts unten = 5 Bits) an.`,
    inputHint: '5-Bit-Folge ohne Leerzeichen (z.B. 10110).',
    explanation: [
      `Zeilenparitätsbits (gerade Parität): ${rowPar.map((p, i) => `Zeile ${i + 1}: $${p}$`).join(', ')}.`,
      `Spaltenparitätsbits (XOR jeder Spalte): ${colPar.map((p, i) => `Spalte ${i + 1}: $${p}$`).join(', ')}.`,
      `Gesamtparitätsbit (XOR der Zeilen- bzw. Spaltenparitätsbits): $${totalPar}$.`,
      `Untere Paritätszeile: $$\\texttt{${ansBits}}$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 3) Fehlerkorrigierende Codes: Codebuch & Hamming-Distanz (Tutorium 3.4)    *
 * -------------------------------------------------------------------------- */

function hammingDist(a: string, b: string): number {
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) d++;
  }
  return d;
}

const CODEBOOKS: readonly { words: Record<string, string>; minDist: number }[] = [
  { words: { A: '010101', B: '011010', C: '110110', D: '000011' }, minDist: 3 },
  { words: { A: '000000', B: '001110', C: '110011', D: '111101' }, minDist: 3 },
  { words: { A: '00000000', B: '00001111', C: '11110000', D: '11111111' }, minDist: 4 },
  { words: { A: '000000', B: '010111', C: '101101', D: '111010' }, minDist: 4 },
];

export function generateFecCodebook(): TaskData {
  const cb = pick(CODEBOOKS);
  const symbols = Object.keys(cb.words);
  const targetSym = pick(symbols);
  const orig = cb.words[targetSym];

  // Flip 1 bit -> guaranteed unique nearest neighbor since minDist >= 3!
  const flipPos = randInt(0, orig.length - 1);
  const rxArr = orig.split('');
  rxArr[flipPos] = rxArr[flipPos] === '0' ? '1' : '0';
  const rx = rxArr.join('');

  const dists = symbols.map((s) => ({ sym: s, word: cb.words[s], d: hammingDist(rx, cb.words[s]) }));
  const tableRows = symbols.map((s) => `${s} & \\texttt{${cb.words[s]}}`).join(' \\\\ ');

  const variant = randInt(0, 1);

  if (variant === 0) {
    return {
      type: 'datkom_l2_fec_codebook',
      mathQuery:
        `\\begin{array}{c|c} \\text{Zeichen} & \\text{Codewort} \\\\ \\hline ${tableRows} \\end{array}` +
        `\\qquad \\text{Empfangen: } \\texttt{${rx}}`,
      answer: targetSym,
      prompt: `Gegeben ist das abgebildete Codebuch. Du empfängst die Bitfolge $\\texttt{${rx}}$. Welches Zeichen ($A, B, C$ oder $D$) wird per **Nearest-Neighbor-Dekodierung** (minimaler Hamming-Abstand) dekodiert?`,
      inputHint: 'Einzelner Buchstabe (A, B, C oder D).',
      explanation: [
        `Wir berechnen den Hamming-Abstand von $\\texttt{${rx}}$ zu jedem Codewort:`,
        ...dists.map((x) => `$d(\\texttt{${rx}}, ${x.sym}) = d(\\texttt{${rx}}, \\texttt{${x.word}}) = ${x.d}$`),
        `Der eindeutige kleinste Abstand ist $1$ zum Codewort **${targetSym}** ($\\texttt{${orig}}$).`,
      ],
    };
  }

  const maxDetect = cb.minDist - 1;
  const maxCorrect = Math.floor((cb.minDist - 1) / 2);

  return {
    type: 'datkom_l2_fec_codebook',
    mathQuery: `\\begin{array}{c|c} \\text{Zeichen} & \\text{Codewort} \\\\ \\hline ${tableRows} \\end{array}`,
    answer: `${cb.minDist},${maxDetect},${maxCorrect}`,
    prompt: `Bestimme für das gegebene Codebuch den minimalen **Hamming-Abstand $d$**, die maximal **erkennbare** Bitfehleranzahl $e_{\\text{erk}}$ und die maximal **korrigierbare** Bitfehleranzahl $e_{\\text{korr}}$.`,
    inputHint: 'Format: d, erkennbar, korrigierbar (z.B. 3, 2, 1).',
    explanation: [
      `Der minimale paarweise Hamming-Abstand zwischen je zwei verschiedenen Codewörtern beträgt $d = ${cb.minDist}$.`,
      `Erkennbare Bitfehler: $e_{\\text{erk}} = d - 1 = ${maxDetect}$.`,
      `Korrigierbare Bitfehler: $e_{\\text{korr}} = \\lfloor (d - 1) / 2 \\rfloor = ${maxCorrect}$.`,
      `Ergebnis: $${cb.minDist}, ${maxDetect}, ${maxCorrect}$.`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 4) Stop-and-Wait mit Bitfehlern (BER + ACK/NAK) (Übung 4.2b)               *
 * -------------------------------------------------------------------------- */

export function generateStopAndWaitBer(): TaskData {
  const latencyMs = pick([10, 20, 25, 30]);
  const rateMbps = pick([10, 20, 50]);
  const payloadBytes = pick([1000, 1500]);
  const headerBytes = 20;
  const ackBytes = 20;
  const ber = pick([1e-5, 5e-5, 1e-4]);
  const berLatex = ber === 1e-5 ? '10^{-5}' : ber === 5e-5 ? '5\\cdot 10^{-5}' : '10^{-4}';

  const dataBits = (payloadBytes + headerBytes) * 8;
  const ackBits = ackBytes * 8;
  const totalBitsPerAttempt = dataBits + ackBits;

  // Probability that BOTH data frame and ACK arrive without bit error
  const pSuccess = Math.pow(1 - ber, totalBitsPerAttempt);
  const expectedAttempts = 1 / pSuccess;

  const tDataMs = (dataBits / (rateMbps * 1e6)) * 1e3;
  const tAckMs = (ackBits / (rateMbps * 1e6)) * 1e3;
  const tCycleMs = tDataMs + latencyMs + tAckMs + latencyMs;

  const goodputKbps = (payloadBytes * 8) / (expectedAttempts * tCycleMs);
  const ans = roundTo(goodputKbps, 2);

  return {
    type: 'datkom_l2_saw_ber',
    mathQuery:
      `t_p = ${latencyMs}\\,\\text{ms},\\; R = ${rateMbps}\\,\\text{Mbit/s},\\; L_{\\text{Nutz}} = ${payloadBytes}\\,\\text{B},\\; H = 20\\,\\text{B},\\; \\text{ACK/NAK} = 20\\,\\text{B},\\; \\text{BER} = ${berLatex}`,
    answer: ans,
    prompt: `Zwei Knoten nutzen **Stop-and-Wait mit ACK/NAK** auf einem fehlerbehafteten Kanal ($\\text{BER} = ${berLatex}$, unkorrelierte Bitfehler; verfälschte Daten oder ACKs lösen eine sofortige Wiederholung per NAK aus). Berechne die **mittlere Nutzdatenrate** in $\\text{kbit/s}$ (auf 2 Nachkommastellen gerundet).`,
    inputHint: 'Mittlere Nutzdatenrate in kbit/s (z.B. 68.54).',
    explanation: [
      `Ein Übertragungsversuch ist genau dann erfolgreich, wenn sowohl der Datenrahmen ($${dataBits}$ Bit) als auch das ACK ($${ackBits}$ Bit) fehlerfrei ankommen:`,
      `$$p_{\\text{Erfolg}} = (1 - \\text{BER})^{${totalBitsPerAttempt}} \\approx ${roundTo(pSuccess, 4)}$$`,
      `Erwartete Anzahl an Versuchen pro Rahmen (geometrische Verteilung): $$E[N] = \\frac{1}{p_{\\text{Erfolg}}} \\approx ${roundTo(expectedAttempts, 4)}.$$`,
      `Dauer eines Zyklus: $T_{\\text{Zyklus}} = t_{\\text{Daten}} + t_{\\text{ACK}} + 2 t_p = ${roundTo(tCycleMs, 4)}\\,\\text{ms}$.`,
      `Mittlere Nutzdatenrate: $$R_{\\text{Nutz}} = \\frac{${payloadBytes * 8}\\,\\text{Bit}}{E[N] \\cdot T_{\\text{Zyklus}}} \\approx ${ans}\\,\\text{kbit/s}.$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 5) Kollisionsfenster in lokalen Netzen (Übung 5.2a)                        *
 * -------------------------------------------------------------------------- */

export function generateCollisionWindow(): TaskData {
  // S1 and S2 at opposite ends of a d-meter corridor, D in the middle (d/2 from each).
  // S1 starts sending a frame of L bytes at t0 = 1000 µs.
  // v = 3e8 m/s (or 2e8 m/s), R in Mbit/s.
  const d = pick([60, 90, 120, 180, 300]); // meters (divisible by 30 for clean µs with v=3e8!)
  const v = 3e8;
  const rateMbps = pick([10, 20, 40]);
  const frameBytes = pick([500, 1000, 1500]);

  const tSendUs = (frameBytes * 8) / rateMbps; // exact µs!
  const tpFullUs = (d / v) * 1e6; // µs from S1 to S2

  const isCsma = randInt(0, 1) === 1;

  if (!isCsma) {
    // Pure ALOHA: S1 and S2 have equal propagation delay d/(2v) to D!
    // Frame from S1 occupies D during [t0 + tpHalf, t0 + tpHalf + tSend].
    // Frame from S2 occupies D during [t2 + tpHalf, t2 + tpHalf + tSend].
    // Collision iff |t2 - t0| < tSend -> collision window length = 2 * tSend!
    const winLen = 2 * tSendUs;
    return {
      type: 'datkom_l2_collision_window',
      mathQuery: `\\text{ALOHA},\\; d = ${d}\\,\\text{m},\\; v = 3\\cdot 10^8\\,\\text{m/s},\\; R = ${rateMbps}\\,\\text{Mbit/s},\\; L = ${frameBytes}\\,\\text{Byte}`,
      answer: String(winLen),
      prompt: `Auf einem $${d}\\,\\text{m}$ langen Flur stehen $S_1$ und $S_2$ an den Enden und Empfänger $D$ exakt in der Mitte. Beide senden gleich lange Rahmen ($L = ${frameBytes}\\,\\text{Byte}$) drahtlos per **reinem ALOHA** an $D$. Wie lang ist das gesamte **Kollisionsfenster** (in $\\mu\\text{s}$), in dem ein Sendebeginn von $S_2$ zu einer Kollision bei $D$ führt?`,
      inputHint: 'Länge des Kollisionsfensters in µs ohne Einheit (z.B. 800).',
      explanation: [
        `Sendedauer eines Rahmens: $$t_S = \\frac{${frameBytes} \\cdot 8\\,\\text{Bit}}{${rateMbps}\\,\\text{Mbit/s}} = ${tSendUs}\\,\\mu\\text{s}.$$`,
        `Da $S_1$ und $S_2$ denselben Abstand $\\frac{d}{2} = ${d / 2}\\,\\text{m}$ zu $D$ haben, hebt sich die Ausbreitungszeit beim Vergleich der Ankunftszeiten bei $D$ exakt weg.`,
        `Eine Kollision tritt auf, wenn $S_2$ im Intervall $(t_0 - t_S,\\; t_0 + t_S)$ sendet.`,
        `Gesamtlänge des Kollisionsfensters: $$2 \\cdot t_S = ${winLen}\\,\\mu\\text{s}.$$`,
      ],
    };
  }

  // CSMA/CD bus: S2 senses the carrier!
  // S1 starts at t0. Signal reaches S2 at t0 + tpFull.
  // Before t0 - tpFull, S1 would have sensed S2's carrier and waited!
  // So a collision happens iff S2 starts in (t0 - tpFull, t0 + tpFull) -> length = 2 * tpFull!
  const winLenUs = roundTo(2 * tpFullUs, 2);

  return {
    type: 'datkom_l2_collision_window',
    mathQuery: `\\text{CSMA/CD},\\; d = ${d}\\,\\text{m},\\; v = 3\\cdot 10^8\\,\\text{m/s},\\; R = ${rateMbps}\\,\\text{Mbit/s},\\; L = ${frameBytes}\\,\\text{Byte}`,
    answer: winLenUs,
    prompt: `$S_1$ und $S_2$ sitzen an den gegenüberliegenden Enden eines $${d}\\,\\text{m}$ langen **CSMA/CD-Busses** ($v = 3\\cdot 10^8\\,\\text{m/s}$). $S_1$ beginnt zum Zeitpunkt $t_0$ mit dem Senden. Wie lang ist das **Kollisionsfenster** (in $\\mu\\text{s}$, auf 2 Nachkommastellen), in dem ein Sendewunsch von $S_2$ zu einer Kollision führt (d.h. bevor Carrier Sensing greift)?`,
    inputHint: 'Länge des Kollisionsfensters in µs (z.B. 0.60).',
    explanation: [
      `Signallaufzeit zwischen $S_1$ und $S_2$: $$t_p = \\frac{d}{v} = \\frac{${d}\\,\\text{m}}{3\\cdot 10^8\\,\\text{m/s}} = ${roundTo(tpFullUs, 2)}\\,\\mu\\text{s}.$$`,
      `Bei CSMA/CD hört jede Station vor dem Senden das Medium ab: Beginnt $S_2$ ab $t_0 + t_p$, erkennt $S_2$ das Signal von $S_1$ und wartet. Beginnt $S_2$ vor $t_0 - t_p$, erkennt $S_1$ das Signal von $S_2$ und wartet.`,
      `Nur im Intervall $(t_0 - t_p,\\; t_0 + t_p)$ bemerken beide einander noch nicht $\\Rightarrow$ Kollisionsfenster der Länge: $$2 \\cdot t_p = ${winLenUs}\\,\\mu\\text{s}.$$`,
      `Hinweis: Datenrate $R$ und Rahmenlänge $L$ gehen hier nicht ein, solange der Rahmen mindestens so lang ist wie die Round-Trip-Time ($t_S \\ge 2 t_p$, hier $t_S = ${tSendUs}\\,\\mu\\text{s}$).`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 6) Visual Switch-Network: Spanning Tree Protocol (STP) (Übung 5.4)         *
 * -------------------------------------------------------------------------- */

const STP_LINKS: readonly { label: string; cost: number }[] = [
  { label: '1G (4)', cost: 4 },
  { label: '100M (19)', cost: 19 },
  { label: '16M (62)', cost: 62 },
  { label: '10M (100)', cost: 100 },
];

export function generateSpanningTreeProtocol(): TaskData {
  // 6 switches laid out in a 2x3 mesh with 8 links (so 3 redundant links -> 3 blocking ports!)
  const rawIds = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  // Shuffle and pick 6 distinct numeric bridge IDs
  for (let i = rawIds.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [rawIds[i], rawIds[j]] = [rawIds[j], rawIds[i]];
  }
  const bridgeNums = rawIds.slice(0, 6);
  const vertices = bridgeNums.map((n) => `S${n}`);
  const idNum = (v: string) => Number(v.slice(1));

  // Fixed clean 2x3 grid layout (normalized 0..1)
  const layout = [
    { vertex: vertices[0], x: 0.12, y: 0.2 },
    { vertex: vertices[1], x: 0.50, y: 0.14 },
    { vertex: vertices[2], x: 0.88, y: 0.2 },
    { vertex: vertices[3], x: 0.12, y: 0.8 },
    { vertex: vertices[4], x: 0.50, y: 0.86 },
    { vertex: vertices[5], x: 0.88, y: 0.8 },
  ];

  // 8 edges: 2 horizontal rows (4 edges) + 3 verticals + 1 diagonal = 8 edges (5 tree + 3 blocking)
  const edgePairs: [number, number][] = [
    [0, 1],
    [1, 2],
    [3, 4],
    [4, 5],
    [0, 3],
    [1, 4],
    [2, 5],
    pick([[0, 4], [1, 3], [1, 5], [2, 4]] as [number, number][]),
  ];

  const edges = edgePairs.map(([u, v]) => {
    const link = pick(STP_LINKS);
    return { from: vertices[u], to: vertices[v], weight: link.cost, label: link.label };
  });

  const graph: GraphJSON = {
    directed: false,
    vertices,
    edges,
    layout,
  };

  // 1. Root Bridge = smallest numeric Bridge ID
  const root = vertices.reduce((best, v) => (idNum(v) < idNum(best) ? v : best), vertices[0]);

  // 2. Dijkstra from root with STP tie-breaking (smaller upstream Bridge ID)
  const dist: Record<string, number> = {};
  const rootPortNeighbor: Record<string, string | null> = {};
  for (const v of vertices) {
    dist[v] = v === root ? 0 : Infinity;
    rootPortNeighbor[v] = null;
  }

  const adj: Record<string, { to: string; cost: number }[]> = {};
  for (const v of vertices) adj[v] = [];
  for (const e of edges) {
    adj[e.from].push({ to: e.to, cost: e.weight! });
    adj[e.to].push({ to: e.from, cost: e.weight! });
  }

  const visited = new Set<string>();
  while (visited.size < vertices.length) {
    let u: string | null = null;
    for (const v of vertices) {
      if (visited.has(v)) continue;
      if (u === null || dist[v] < dist[u] || (dist[v] === dist[u] && idNum(v) < idNum(u))) {
        u = v;
      }
    }
    if (u === null || dist[u] === Infinity) break;
    visited.add(u);

    for (const nb of adj[u]) {
      const cand = dist[u] + nb.cost;
      if (
        cand < dist[nb.to] ||
        (cand === dist[nb.to] &&
          rootPortNeighbor[nb.to] !== null &&
          idNum(u) < idNum(rootPortNeighbor[nb.to]!))
      ) {
        dist[nb.to] = cand;
        rootPortNeighbor[nb.to] = u;
      }
    }
  }

  // 3. Classify every link's two ports into RP / DP / BL
  interface LinkRole {
    u: string;
    v: string;
    cost: number;
    roleU: 'RP' | 'DP' | 'BL';
    roleV: 'RP' | 'DP' | 'BL';
    blockedSwitch: string | null;
  }
  const linkRoles: LinkRole[] = edges.map((e) => {
    const u = e.from;
    const v = e.to;
    if (rootPortNeighbor[u] === v) {
      return { u, v, cost: e.weight!, roleU: 'RP', roleV: 'DP', blockedSwitch: null };
    }
    if (rootPortNeighbor[v] === u) {
      return { u, v, cost: e.weight!, roleU: 'DP', roleV: 'RP', blockedSwitch: null };
    }
    // Redundant non-tree link: lower root path cost (tie-break: lower Bridge ID) gets DP, other gets BL
    const uWins = dist[u] < dist[v] || (dist[u] === dist[v] && idNum(u) < idNum(v));
    return {
      u,
      v,
      cost: e.weight!,
      roleU: uWins ? 'DP' : 'BL',
      roleV: uWins ? 'BL' : 'DP',
      blockedSwitch: uWins ? v : u,
    };
  });

  // Pick a non-root switch that is at least 1 hop away (preferring highest cost) for the query steps
  const nonRoots = vertices.filter((v) => v !== root).sort((a, b) => dist[b] - dist[a]);
  const querySwitch = nonRoots[0];
  const blockedLinks = linkRoles.filter((lr) => lr.blockedSwitch !== null);
  const queryBlocked = blockedLinks[0];

  const steps: TaskStep[] = [
    {
      instruction: 'Schritt 1: Welcher Switch wird als Root Bridge gewählt? (Kleinste Switch-ID)',
      kind: 'text',
      answer: root,
      annotation: `${root} hat die kleinste Bridge-ID (${idNum(root)}).`,
    },
    {
      instruction: `Schritt 2: Bestimme die minimalen Root-Pfadkosten von ${querySwitch} zur Root Bridge ${root}.`,
      kind: 'text',
      answer: String(dist[querySwitch]),
      annotation: `Pfadkosten(${querySwitch} → ${root}) = ${dist[querySwitch]} (via ${rootPortNeighbor[querySwitch]}).`,
    },
    {
      instruction: `Schritt 3: Zu welchem direkten Nachbar-Switch zeigt der Root Port (RP) von ${querySwitch}?`,
      kind: 'text',
      answer: rootPortNeighbor[querySwitch]!,
      annotation: `Root Port von ${querySwitch} zeigt Richtung ${rootPortNeighbor[querySwitch]}.`,
    },
    {
      instruction: `Schritt 4: Auf dem redundanten Link ${queryBlocked.u} – ${queryBlocked.v}: Welcher Switch setzt seinen Port auf Blocking (BL)?`,
      kind: 'text',
      answer: queryBlocked.blockedSwitch!,
      annotation: `${queryBlocked.u} (Kosten ${dist[queryBlocked.u]}) vs. ${queryBlocked.v} (Kosten ${dist[queryBlocked.v]}) → ${queryBlocked.blockedSwitch} blockiert (BL).`,
    },
  ];

  const roleSummary = linkRoles
    .map((lr) => `${lr.u}(${lr.roleU}) -- ${lr.v}(${lr.roleV}) [Kosten ${lr.cost}]`)
    .join('; ');

  return {
    type: 'datkom_l2_stp',
    mathQuery: `\\text{IEEE 802.1D Kosten: } 1\\,\\text{Gbit/s}=4,\\; 100\\,\\text{Mbit/s}=19,\\; 16\\,\\text{Mbit/s}=62,\\; 10\\,\\text{Mbit/s}=100`,
    answer: '',
    graph,
    steps,
    prompt: `Analysiere das gezeigte Layer-2-Switch-Netzwerk mit dem **Spanning Tree Protocol (STP)** (Switch-Zahl = Bridge-ID, Kantenbeschriftung = Bandbreite & IEEE 802.1D-Kosten). Bestimme Root Bridge, Pfadkosten, Root Port und blockierte Ports.`,
    taskList: [
      `1. Root Bridge bestimmen (kleinste ID)`,
      `2. Root-Pfadkosten von ${querySwitch} berechnen`,
      `3. Root Port (RP) von ${querySwitch} angeben`,
      `4. Blocking-Port (BL) auf Link ${queryBlocked.u}–${queryBlocked.v} bestimmen`,
    ],
    explanation: [
      `Root Bridge: **${root}** (kleinste Bridge-ID ${idNum(root)}).`,
      `Root-Pfadkosten aller Switches: ${vertices.map((v) => `${v}: ${dist[v]}`).join(', ')}.`,
      `Alle Portrollen (RP = Root Port, DP = Designated Port, BL = Blocking): ${roleSummary}.`,
    ],
  };
}
