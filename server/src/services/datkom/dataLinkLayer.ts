import { TaskData } from '../math/types';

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
 * 1) Bit-Stuffing & Entstuffing (Übung 3.1 & Tutorium 3.2)                   *
 * -------------------------------------------------------------------------- */

function bitStuffHDLC(bits: string): string {
  let out = '';
  let ones = 0;
  for (const ch of bits) {
    out += ch;
    if (ch === '1') {
      ones++;
      if (ones === 5) {
        out += '0';
        ones = 0;
      }
    } else {
      ones = 0;
    }
  }
  return out;
}

export function generateBitStuffing(): TaskData {
  // Generate a 16-bit payload guaranteed to contain at least two runs of >=5 ones
  const templates = [
    () => `01111110${randInt(0, 1)}11111${randInt(0, 1)}0`,
    () => `1111101011111100`,
    () => `0111110111111010`,
    () => `1011111101111101`,
    () => `0011111110111110`,
    () => `1111110010111111`,
  ];
  let payload = pick(templates)();
  // Slightly randomize a couple of non-run bits for variety
  const prefix = `${randInt(0, 1)}${randInt(0, 1)}`;
  payload = prefix + payload.slice(2);

  const stuffed = bitStuffHDLC(payload);
  const isStuffing = randInt(0, 1) === 0;

  if (isStuffing) {
    return {
      type: 'datkom_l2_bit_stuffing',
      mathQuery: `\\text{Nutzdaten: } \\texttt{${payload}} \\quad (\\text{Flag: } \\texttt{01111110})`,
      answer: stuffed,
      prompt: `Führe HDLC-Bit-Stuffing (Flag $\\texttt{01111110}$: nach fünf aufeinanderfolgenden Einsen wird eine $\\texttt{0}$ eingefügt) auf die Nutzdatenfolge aus. Gib nur die gestuffte Nutzdatenfolge (ohne Start-/End-Flags) an.`,
      inputHint: 'Bitfolge ohne Leerzeichen und ohne Flags (z.B. 011111010...).',
      explanation: [
        `Regel bei Flag $\\texttt{01111110}$: Sobald in den Nutzdaten fünf Einsen ($\\texttt{11111}$) direkt hintereinander auftreten, fügt der Sender unmittelbar danach eine $\\texttt{0}$ ein.`,
        `Eingabe (${payload.length} Bit): $\\texttt{${payload}}$`,
        `Ergebnis nach Bit-Stuffing (${stuffed.length} Bit, ${stuffed.length - payload.length} eingefügte Nullen): $$\\texttt{${stuffed}}$$`,
      ],
    };
  }

  return {
    type: 'datkom_l2_bit_stuffing',
    mathQuery: `\\text{Empfangene Nutzdaten (gestufft): } \\texttt{${stuffed}}`,
    answer: payload,
    prompt: `Ein Empfänger erhält nach Entfernen der Start-/End-Flags ($\\texttt{01111110}$) die gezeigte mit HDLC-Bit-Stuffing codierte Bitfolge. Führe das Entstuffing durch und gib die ursprünglichen Nutzdaten an.`,
    inputHint: 'Ursprüngliche Bitfolge ohne Leerzeichen.',
    explanation: [
      `Beim Entstuffing entfernt der Empfänger jede $\\texttt{0}$, die unmittelbar auf fünf aufeinanderfolgende Einsen ($\\texttt{11111}$) folgt.`,
      `Empfangen (${stuffed.length} Bit): $\\texttt{${stuffed}}$`,
      `Entstuffte Nutzdaten (${payload.length} Bit): $$\\texttt{${payload}}$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 2) CRC-Prüfsumme (Übung 3.4 & Tutorium 3.3)                                *
 * -------------------------------------------------------------------------- */

interface CrcPoly {
  bits: string;
  latex: string;
}

const CRC_POLYS: readonly CrcPoly[] = [
  { bits: '1011', latex: 'x^3 + x + 1' },
  { bits: '1101', latex: 'x^3 + x^2 + 1' },
  { bits: '10011', latex: 'x^4 + x + 1' },
  { bits: '10101', latex: 'x^4 + x^2 + 1' },
  { bits: '11001', latex: 'x^4 + x^3 + 1' },
];

function computeCrc(message: string, generator: string): { remainder: string; steps: string[] } {
  const r = generator.length - 1;
  const padded = (message + '0'.repeat(r)).split('').map(Number);
  const gen = generator.split('').map(Number);
  const steps: string[] = [];

  for (let i = 0; i <= padded.length - gen.length; i++) {
    if (padded[i] === 1) {
      const before = padded.slice(i, i + gen.length).join('');
      for (let j = 0; j < gen.length; j++) {
        padded[i + j] ^= gen[j];
      }
      const after = padded.slice(i, i + gen.length).join('');
      steps.push(`Position ${i}: $\\texttt{${before}} \\oplus \\texttt{${generator}} = \\texttt{${after}}$`);
    }
  }
  const remainder = padded.slice(padded.length - r).join('');
  return { remainder, steps };
}

export function generateCRC(): TaskData {
  const poly = pick(CRC_POLYS);
  const r = poly.bits.length - 1;
  // Generate an 8-bit message starting with 1
  let msg = '1';
  for (let i = 1; i < 8; i++) msg += String(randInt(0, 1));

  const { remainder, steps } = computeCrc(msg, poly.bits);
  const variant = randInt(0, 1);

  if (variant === 1) {
    // Variant 1: Receiver-side CRC check (corrupted or error-free transmitted frame)
    const transmitted = msg + remainder;
    const introduceError = randInt(0, 1) === 1;
    let received = transmitted;
    let flipIdx = -1;
    if (introduceError) {
      flipIdx = randInt(0, transmitted.length - 1);
      received =
        transmitted.slice(0, flipIdx) +
        (transmitted[flipIdx] === '1' ? '0' : '1') +
        transmitted.slice(flipIdx + 1);
    }

    // Divide received directly by G(x) without appending zeros
    const rxArr = received.split('').map(Number);
    const gen = poly.bits.split('').map(Number);
    for (let i = 0; i <= rxArr.length - gen.length; i++) {
      if (rxArr[i] === 1) {
        for (let j = 0; j < gen.length; j++) rxArr[i + j] ^= gen[j];
      }
    }
    const rxRem = rxArr.slice(rxArr.length - r).join('');
    const isErrorFree = rxRem === '0'.repeat(r);

    return {
      type: 'datkom_l2_crc',
      examTitle: 'CRC (Empfängerprüfung)',
      mathQuery: `T = \\texttt{${received}}, \\quad G(x) = ${poly.latex} \\;\\;(\\texttt{${poly.bits}})`,
      answer: rxRem,
      prompt: `Ein Empfänger erhält die mittels CRC gesicherte Bitfolge $T$ zum Generatorpolynom $G(x)$. Führen Sie die Polynomdivision modulo 2 durch und geben Sie den ${r}-Bit-Rest an (bei fehlerfreier Übertragung $\\texttt{${'0'.repeat(r)}}$).`,
      inputHint: `${r}-Bit-Rest ohne Leerzeichen (z.B. ${'0'.repeat(r)}).`,
      explanation: [
        `Am Empfänger wird die empfangene Bitfolge $T = \\texttt{${received}}$ direkt (ohne Anhängen von Nullen) modulo 2 durch $G = \\texttt{${poly.bits}}$ dividiert.`,
        `Der verbleibende ${r}-Bit-Rest lautet: $$\\text{Rest} = \\texttt{${rxRem}}$$`,
        isErrorFree
          ? `Da der Rest gleich $0$ ist, wird **kein Übertragungsfehler** erkannt.`
          : `Da der Rest $\\neq 0$ ist, erkennt der Empfänger einen **Übertragungsfehler** (Bit an 0-basierter Position ${flipIdx} war gekippt).`,
      ],
    };
  }

  return {
    type: 'datkom_l2_crc',
    examTitle: 'CRC (Prüfsumme berechnen)',
    mathQuery: `M = \\texttt{${msg}}, \\quad G(x) = ${poly.latex} \\;\\;(\\texttt{${poly.bits}})`,
    answer: remainder,
    prompt: `Berechnen Sie die ${r}-Bit-CRC-Prüfsumme für die Nachricht $M$ mit dem Generatorpolynom $G(x)$.`,
    inputHint: `${r}-Bit-Prüfsumme ohne Leerzeichen (z.B. ${'0'.repeat(r - 1)}1).`,
    explanation: [
      `Grad des Generatorpolynoms: $r = ${r}$. Wir hängen $r = ${r}$ Nullen an $M$ an: $M' = \\texttt{${msg}${'0'.repeat(r)}}$.`,
      `Polynomdivision modulo 2 (XOR) mit $G = \\texttt{${poly.bits}}$:`,
      ...steps,
      `Der ${r}-Bit-Rest ist die CRC-Prüfsumme: $$\\text{CRC} = \\texttt{${remainder}}$$ (Übertragene Folge: $\\texttt{${msg}\\,${remainder}}$).`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 3) Hamming-Code (Übung 4.1 & Tutorium 4.4)                                 *
 * -------------------------------------------------------------------------- */

function encodeHamming(dataBits: number[]): number[] {
  // Find number of parity bits r such that 2^r >= m + r + 1
  const m = dataBits.length;
  let r = 0;
  while ((1 << r) < m + r + 1) r++;
  const n = m + r;
  const code = new Array<number>(n + 1).fill(0); // 1-indexed

  // Place data bits at non-power-of-two positions
  let dIdx = 0;
  for (let pos = 1; pos <= n; pos++) {
    if ((pos & (pos - 1)) !== 0) {
      code[pos] = dataBits[dIdx++];
    }
  }
  // Compute even parity bits at powers of two
  for (let k = 0; k < r; k++) {
    const pPos = 1 << k;
    let parity = 0;
    for (let pos = 1; pos <= n; pos++) {
      if ((pos & pPos) !== 0 && pos !== pPos) {
        parity ^= code[pos];
      }
    }
    code[pPos] = parity;
  }
  return code.slice(1); // 0-indexed array of length n
}

export function generateHammingCode(): TaskData {
  const variant = randInt(0, 2);

  if (variant === 0) {
    // Encode 4 data bits into Hamming(7,4) with even parity (compact & exam-friendly)
    const data = Array.from({ length: 4 }, () => randInt(0, 1));
    const code = encodeHamming(data);
    const dataStr = data.join('');
    const codeStr = code.join('');

    return {
      type: 'datkom_l2_hamming',
      examTitle: 'Hamming-Code (Codieren)',
      mathQuery: `\\text{Nutzdaten: } \\texttt{${dataStr}} \\quad (\\text{gerade Parität})`,
      answer: codeStr,
      prompt: `Berechnen Sie das 7-Bit-Hamming-Codewort (Prüfbits an den Zweierpotenzen $1, 2, 4$, gerade Parität) für die 4-Bit-Dateneinheit.`,
      inputHint: '7-Bit-Codewort ohne Leerzeichen (z.B. 0110011).',
      explanation: [
        `Anordnung der 7 Positionen: $(p_1, p_2, d_1, p_4, d_2, d_3, d_4) = (p_1, p_2, ${data[0]}, p_4, ${data[1]}, ${data[2]}, ${data[3]})$.`,
        `$p_1$ (Positionen $1, 3, 5, 7$): $p_1 = d_1 \\oplus d_2 \\oplus d_4 = ${data[0]} \\oplus ${data[1]} \\oplus ${data[3]} = ${code[0]}$.`,
        `$p_2$ (Positionen $2, 3, 6, 7$): $p_2 = d_1 \\oplus d_3 \\oplus d_4 = ${data[0]} \\oplus ${data[2]} \\oplus ${data[3]} = ${code[1]}$.`,
        `$p_4$ (Positionen $4, 5, 6, 7$): $p_4 = d_2 \\oplus d_3 \\oplus d_4 = ${data[1]} \\oplus ${data[2]} \\oplus ${data[3]} = ${code[3]}$.`,
        `Vollständiges Hamming-Codewort: $$\\texttt{${codeStr}}$$`,
      ],
    };
  }

  // Variants 1 & 2: Decode 12-bit Hamming(12,8) with 1 flipped bit
  const data = Array.from({ length: 8 }, () => randInt(0, 1));
  const validCode = encodeHamming(data); // length 12
  const errPos = randInt(1, 12); // 1-indexed error position
  const received = validCode.slice();
  received[errPos - 1] ^= 1;

  // Compute syndrome bits p1, p2, p4, p8 with explicit position breakdown
  const syndBits: number[] = [];
  const syndDetails: string[] = [];
  for (let k = 0; k < 4; k++) {
    const pPos = 1 << k;
    let parity = 0;
    const coveredPos: number[] = [];
    const coveredVals: number[] = [];
    for (let pos = 1; pos <= 12; pos++) {
      if ((pos & pPos) !== 0) {
        parity ^= received[pos - 1];
        coveredPos.push(pos);
        coveredVals.push(received[pos - 1]);
      }
    }
    syndBits.push(parity);
    syndDetails.push(
      `$p_${pPos}$ (Pos. ${coveredPos.join(', ')}): $${coveredVals.join(' \\oplus ')} = ${parity}$`,
    );
  }
  const failedChecks = [1, 2, 4, 8].filter((_, k) => syndBits[k] === 1);
  const recGrouped = `${received.slice(0, 4).join('')}\\,${received.slice(4, 8).join('')}\\,${received.slice(8, 12).join('')}`;

  if (variant === 2) {
    // Variant 2 (Zusatzaufgaben 4.2b): Correct the codeword and output original 8-bit payload
    const dataStr = data.join('');
    return {
      type: 'datkom_l2_hamming',
      examTitle: 'Hamming-Code (Dekodieren & Korrigieren)',
      mathQuery: `\\text{Empfangen: } \\texttt{${recGrouped}} \\quad (\\text{gerade Parität})`,
      answer: dataStr,
      prompt: `Sie empfangen die 12-Bit-Hamming-Sequenz (Positionen von links nach rechts ab 1 nummeriert, Prüfbits an $1, 2, 4, 8$, gerade Parität) mit genau einem Bitfehler. Korrigieren Sie das Codewort und geben Sie die ursprüngliche **8-Bit-Nutzdatenfolge** an.`,
      inputHint: '8-Bit-Nutzdatenfolge ohne Leerzeichen (z.B. 10110010).',
      explanation: [
        `Prüfung der Paritätsgruppen (1-basiert, gerade Parität):`,
        ...syndDetails,
        `Das Syndrom ergibt die Fehlerposition: $${failedChecks.join(' + ')} = ${errPos}$.`,
        `Nach Kippen von Bit ${errPos} lautet das korrigierte Codewort $\\texttt{${validCode.join('')}}$.`,
        `Auslesen der Nutzdatenbits an den Positionen $3, 5, 6, 7, 9, 10, 11, 12$: $$\\texttt{${dataStr}}$$`,
      ],
    };
  }

  return {
    type: 'datkom_l2_hamming',
    examTitle: 'Hamming-Code (Fehlerposition)',
    mathQuery: `\\text{Empfangen: } \\texttt{${recGrouped}} \\quad (\\text{gerade Parität})`,
    answer: String(errPos),
    prompt: `Sie empfangen eine 12-Bit-Hamming-Sequenz (Positionen von links nach rechts ab 1 nummeriert, Prüfbits an $1, 2, 4, 8$, gerade Parität) mit genau einem Bitfehler. Bestimmen Sie die 1-basierte Position (1 bis 12) des gekippten Bits.`,
    inputHint: 'Ganze Zahl zwischen 1 und 12 (z.B. 5).',
    explanation: [
      `Prüfung der Paritätsgruppen (1-basiert, gerade Parität):`,
      ...syndDetails,
      `Fehlgeschlagene Prüfbit-Positionen: $\\{${failedChecks.join(', ')}\\}$.`,
      `Die Summe (Syndrom) liefert direkt die Fehlerposition: $$${failedChecks.join(' + ')} = ${errPos}.$$`,
      `Korrigierte Nutzdaten (Positionen $3, 5, 6, 7, 9, 10, 11, 12$): $\\texttt{${data.join('')}}$.`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 4) Paketfehlerrate (PER) & Parität (Übung 3.2 & Übung 3.5)                 *
 * -------------------------------------------------------------------------- */

export function generatePerParity(): TaskData {
  const bytes = pick([64, 128, 256, 512, 1000, 1500, 1518]);
  const bits = bytes * 8;
  const mantissa = pick([1, 2, 3, 5, 7]);
  const exp = pick([5, 6]); // 10^-5 or 10^-6
  const ber = mantissa * Math.pow(10, -exp);

  const per = 1 - Math.pow(1 - ber, bits);
  const perPct = per * 100;
  const ans = roundTo(perPct, 2);

  return {
    type: 'datkom_l2_per_parity',
    mathQuery: `\\text{BER} = ${mantissa} \\cdot 10^{-${exp}}, \\quad L = ${bytes}\\,\\text{Byte}`,
    answer: ans,
    prompt: `Bei einer Übertragung treten unkorrelierte Bitfehler mit $\\text{BER} = ${mantissa}\\cdot 10^{-${exp}}$ auf. Berechne die Paketfehlerrate (PER) in Prozent (\\%) für ein Paket der Länge $L = ${bytes}\\,\\text{Byte}$ (auf 2 Nachkommastellen gerundet).`,
    inputHint: 'Prozentwert auf 2 Nachkommastellen ohne %-Zeichen (z.B. 3.52).',
    explanation: [
      `Anzahl der Bits im Paket: $n = ${bytes} \\cdot 8 = ${bits}\\,\\text{Bit}$.`,
      `Wahrscheinlichkeit, dass alle $n$ Bits fehlerfrei übertragen werden: $(1 - \\text{BER})^n = (1 - ${mantissa}\\cdot 10^{-${exp}})^{${bits}} \\approx ${roundTo(1 - per, 6)}$.`,
      `Paketfehlerrate (mindestens ein Bitfehler):`,
      `$$\\text{PER} = 1 - (1 - \\text{BER})^n \\approx ${roundTo(per, 6)} = ${ans}\\,\\%.$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 5) Stop-and-Wait, Sliding-Window & HDLC (Übung 4.2, 4.3 & Tutorium 4.2)    *
 * -------------------------------------------------------------------------- */

export function generateArqEfficiency(): TaskData {
  const variant = randInt(0, 2);

  if (variant === 0) {
    // Stop-and-Wait Nutzdatenrate in kbit/s (Übung 4.2a)
    const latencyMs = pick([10, 20, 25, 30, 50]);
    const rateMbps = pick([10, 20, 50, 100]);
    const payloadBytes = pick([1000, 1200, 1500]);
    const headerBytes = 20;
    const ackBytes = 20;

    const frameBits = (payloadBytes + headerBytes) * 8;
    const ackBits = ackBytes * 8;
    const tSendDataMs = (frameBits / (rateMbps * 1e6)) * 1e3;
    const tSendAckMs = (ackBits / (rateMbps * 1e6)) * 1e3;
    const cycleMs = tSendDataMs + latencyMs + tSendAckMs + latencyMs;
    const goodputKbps = (payloadBytes * 8) / cycleMs; // bit / ms = kbit/s!
    const ans = roundTo(goodputKbps, 2);

    return {
      type: 'datkom_l2_arq_efficiency',
      mathQuery: `t_p = ${latencyMs}\\,\\text{ms},\\; R = ${rateMbps}\\,\\text{Mbit/s},\\; L_{\\text{Nutz}} = ${payloadBytes}\\,\\text{B},\\; H = ${headerBytes}\\,\\text{B},\\; \\text{ACK} = ${ackBytes}\\,\\text{B}`,
      answer: ans,
      prompt: `Zwei Knoten nutzen Stop-and-Wait (ohne Bitfehler). Berechne die maximal erreichbare Nutzdatenrate in $\\text{kbit/s}$ (auf 2 Nachkommastellen gerundet).`,
      inputHint: 'Nutzdatenrate in kbit/s auf 2 Nachkommastellen (z.B. 237.08).',
      explanation: [
        `Sendedauer eines Datenrahmens (${payloadBytes + headerBytes} Byte): $$t_{\\text{Daten}} = \\frac{${frameBits}\\,\\text{Bit}}{${rateMbps}\\,\\text{Mbit/s}} = ${roundTo(tSendDataMs, 4)}\\,\\text{ms}.$$`,
        `Sendedauer eines ACK-Rahmens (${ackBytes} Byte): $$t_{\\text{ACK}} = \\frac{${ackBits}\\,\\text{Bit}}{${rateMbps}\\,\\text{Mbit/s}} = ${roundTo(tSendAckMs, 4)}\\,\\text{ms}.$$`,
        `Gesamtdauer eines Zyklus (Daten senden + Latenz + ACK senden + Latenz): $$T_{\\text{Zyklus}} = ${roundTo(tSendDataMs, 4)} + ${latencyMs} + ${roundTo(tSendAckMs, 4)} + ${latencyMs} = ${roundTo(cycleMs, 4)}\\,\\text{ms}.$$`,
        `Nutzdatenrate: $$R_{\\text{Nutz}} = \\frac{${payloadBytes} \\cdot 8\\,\\text{Bit}}{${roundTo(cycleMs, 4)}\\,\\text{ms}} = ${ans}\\,\\text{kbit/s}.$$`,
      ],
    };
  }

  if (variant === 1) {
    // Sliding-Window (Go-Back-N) Auslastung in % (Tutorium 4.2c/d)
    const frameBytes = pick([1000, 1500]);
    const rateMbps = pick([6, 8, 10, 12]);
    const latencyMs = pick([15, 20, 25, 30]);
    const windowSize = pick([4, 5, 8, 10, 16, 40]);

    const tSendMs = ((frameBytes * 8) / (rateMbps * 1e6)) * 1e3;
    const eff = Math.min(1, (windowSize * tSendMs) / (tSendMs + 2 * latencyMs));
    const effPct = eff * 100;
    const ans = roundTo(effPct, 2);

    return {
      type: 'datkom_l2_arq_efficiency',
      mathQuery: `L = ${frameBytes}\\,\\text{Byte},\\; R = ${rateMbps}\\,\\text{Mbit/s},\\; t_p = ${latencyMs}\\,\\text{ms},\\; W = ${windowSize}`,
      answer: ans,
      prompt: `Ein Sliding-Window-Protokoll (Go-Back-N, Fenstergröße $W = ${windowSize}$) überträgt fehlerfrei Rahmen der Länge $L = ${frameBytes}\\,\\text{Byte}$ (Header und ACK-Sendedauer vernachlässigbar). Berechne die Kanalauslastung $\\eta$ in Prozent (\\%, auf 2 Nachkommastellen gerundet).`,
      inputHint: 'Prozentwert auf 2 Nachkommastellen ohne %-Zeichen (z.B. 16.13 oder 100.00).',
      explanation: [
        `Sendedauer pro Rahmen: $$t_S = \\frac{${frameBytes} \\cdot 8\\,\\text{Bit}}{${rateMbps}\\,\\text{Mbit/s}} = ${roundTo(tSendMs, 4)}\\,\\text{ms}.$$`,
        `Dauer bis zum Eintreffen der Bestätigung des 1. Rahmens: $t_S + 2 t_p = ${roundTo(tSendMs + 2 * latencyMs, 4)}\\,\\text{ms}$.`,
        `Auslastung bei Fenstergröße $W = ${windowSize}$:`,
        `$$\\eta = \\min\\!\\left(1,\\; \\frac{W \\cdot t_S}{t_S + 2 t_p}\\right) = \\min\\!\\left(1,\\; \\frac{${windowSize} \\cdot ${roundTo(tSendMs, 4)}}{${roundTo(tSendMs + 2 * latencyMs, 4)}}\\right) \\approx ${roundTo(eff, 4)} = ${ans}\\,\\%.$$`,
      ],
    };
  }

  // Variant 2: HDLC Sequence Numbers (Übung 4.3)
  const kBits = pick([3, 4]);
  const mod = 1 << kBits;
  const maxWindow = mod - 1;
  const firstUnacked = randInt(0, mod - 1);
  const sentCount = randInt(2, 4);
  const sentList = Array.from({ length: sentCount }, (_, i) => (firstUnacked + i) % mod);
  const remaining = maxWindow - sentCount;

  return {
    type: 'datkom_l2_arq_efficiency',
    mathQuery: `k = ${kBits}\\,\\text{Bit},\\; \\text{gesendet (unquittiert): } N(S) \\in \\{${sentList.join(', ')}\\}`,
    answer: String(remaining),
    prompt: `Bei HDLC (Go-Back-N) werden $k = ${kBits}$ Bit für Sequenznummern $N(S)$ verwendet und das Sendefenster habe maximale Größe ($W_{\\max} = 2^k - 1$). Bisher wurden die Rahmen mit $N(S) \\in \\{${sentList.join(', ')}\\}$ ohne Quittung gesendet. Wie viele weitere Rahmen darf der Sender aktuell noch verschicken, bevor eine Quittung eintrifft?`,
    inputHint: 'Ganze Zahl (z.B. 12).',
    explanation: [
      `Bei $k = ${kBits}$ Bit gibt es $2^${kBits} = ${mod}$ Sequenznummern ($0$ bis ${mod - 1}$).`,
      `Die maximale Fenstergröße bei HDLC (Go-Back-N) beträgt $W_{\\max} = 2^k - 1 = ${maxWindow}$, damit neue Rahmen eindeutig von alten unterschieden werden können.`,
      `Da bereits ${sentCount} Rahmen unquittiert im Fenster sind, darf der Sender noch $${maxWindow} - ${sentCount} = ${remaining}$ weitere Rahmen senden.`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 6) ALOHA, Slotted ALOHA, CSMA/CD & Token-Ring (Übung 5.1, 5.2, Tut 4.3)    *
 * -------------------------------------------------------------------------- */

export function generateAlohaCsma(): TaskData {
  const variant = randInt(0, 2);

  if (variant === 0) {
    // Slotted ALOHA or Pure ALOHA throughput S (Übung 5.1b/c)
    const N = pick([5, 8, 10, 12, 16]);
    const p = pick([0.05, 0.08, 0.1, 0.15]);
    const isSlotted = randInt(0, 1) === 0;

    const S = isSlotted
      ? N * p * Math.pow(1 - p, N - 1)
      : N * p * Math.pow(1 - p, 2 * (N - 1));
    const ans = roundTo(S, 3);

    return {
      type: 'datkom_l2_aloha_csma',
      mathQuery: `\\text{${isSlotted ? 'Slotted ALOHA' : 'Pure ALOHA'}}, \\quad N = ${N}\\text{ Stationen}, \\quad p = ${p}`,
      answer: ans,
      prompt: `$N = ${N}$ Stationen teilen sich einen Kanal per ${isSlotted ? 'Slotted ALOHA' : 'reinem ALOHA (ohne Zeitslots)'}. Jede Station beginnt pro Rahmendauer $T$ unabhängig mit Wahrscheinlichkeit $p = ${p}$ eine Übertragung. Berechne den Durchsatz $S$ in Rahmen pro Rahmendauer $T$ (auf 3 Nachkommastellen gerundet).`,
      inputHint: 'Dezimalzahl auf 3 Nachkommastellen (z.B. 0.315).',
      explanation: isSlotted
        ? [
            `Bei Slotted ALOHA ist ein Zeitslot erfolgreich, wenn genau eine der $N$ Stationen sendet und die übrigen $N - 1$ schweigen:`,
            `$$S = N \\cdot p \\cdot (1 - p)^{N - 1}$$`,
            `Einsetzen: $$S = ${N} \\cdot ${p} \\cdot (1 - ${p})^{${N - 1}} \\approx ${ans}.$$`,
          ]
        : [
            `Bei reinem ALOHA beträgt das Verwundbarkeitsfenster $2T$ (von $t_0 - T$ bis $t_0 + T$), da Überlappungen am Anfang und Ende zu Kollisionen führen.`,
            `Die Erfolgswahrscheinlichkeit eines Rahmens ist daher $(1 - p)^{2(N - 1)}$, und der Gesamtdurchsatz beträgt:`,
            `$$S = N \\cdot p \\cdot (1 - p)^{2(N - 1)} = ${N} \\cdot ${p} \\cdot (1 - ${p})^{${2 * (N - 1)}} \\approx ${ans}.$$`,
          ],
    };
  }

  if (variant === 1) {
    // CSMA/CD minimum frame length in Byte (Übung 5.2b)
    const distM = pick([100, 200, 250, 500, 1000, 2500]);
    const v = 2e8;
    const rateMbps = pick([10, 20, 100, 1000]);
    // L_min = 2 * (d / v) * R  (in bits) -> / 8 in bytes
    const lMinBits = 2 * (distM / v) * rateMbps * 1e6;
    const lMinBytes = Math.ceil(lMinBits / 8);

    return {
      type: 'datkom_l2_aloha_csma',
      mathQuery: `d = ${distM}\\,\\text{m}, \\quad v = 2\\cdot 10^8\\,\\text{m/s}, \\quad R = ${rateMbps}\\,\\text{Mbit/s}`,
      answer: String(lMinBytes),
      prompt: `Ein CSMA/CD-Bus hat die maximale Ausdehnung $d = ${distM}\\,\\text{m}$, Signalausbreitungsgeschwindigkeit $v = 2\\cdot 10^8\\,\\text{m/s}$ und Datenrate $R = ${rateMbps}\\,\\text{Mbit/s}$. Berechne die minimale Rahmenlänge $L_{\\min}$ in Byte (aufgerundet auf ganze Byte).`,
      inputHint: 'Ganze Zahl in Byte ohne Einheit (z.B. 64).',
      explanation: [
        `Damit ein Sender eine Kollision noch vor Ende seiner eigenen Übertragung erkennt, muss die Sendedauer mindestens der Round-Trip-Time entsprechen: $t_S \\ge 2 \\cdot t_p = 2 \\cdot \\frac{d}{v}$.`,
        `$$L_{\\min} = 2 \\cdot \\frac{d}{v} \\cdot R = 2 \\cdot \\frac{${distM}\\,\\text{m}}{2\\cdot 10^8\\,\\text{m/s}} \\cdot ${rateMbps}\\,\\text{Mbit/s} = ${roundTo(lMinBits, 1)}\\,\\text{Bit}.$$`,
        `Umrechnung in Byte: $$L_{\\min,\\text{Byte}} = \\left\\lceil \\frac{${roundTo(lMinBits, 1)}}{8} \\right\\rceil = ${lMinBytes}\\,\\text{Byte}.$$`,
      ],
    };
  }

  // Variant 2: Token-Ring round-trip time in µs (Tutorium 4.3b)
  const N = pick([5, 10, 20, 50, 100]);
  const segM = pick([50, 100, 200]);
  const delayBits = pick([8, 16, 24]);
  const rateMbps = pick([4, 16]);
  const v = 2e8;

  const propUs = ((N * segM) / v) * 1e6;
  const stationUs = ((N * delayBits) / (rateMbps * 1e6)) * 1e6;
  const totalUs = propUs + stationUs;
  const ans = roundTo(totalUs, 2);

  return {
    type: 'datkom_l2_aloha_csma',
    mathQuery: `N = ${N}\\text{ Stationen},\\; d_{\\text{Seg}} = ${segM}\\,\\text{m},\\; v = 2\\cdot 10^8\\,\\text{m/s},\\; R = ${rateMbps}\\,\\text{Mbit/s},\\; \\Delta = ${delayBits}\\,\\text{Bit/Station}`,
    answer: ans,
    prompt: `In einem Token-Ring sind $N = ${N}$ Stationen jeweils über $${segM}\\,\\text{m}$ Kabel verbunden ($v = 2\\cdot 10^8\\,\\text{m/s}$, $R = ${rateMbps}\\,\\text{Mbit/s}$). Jede Station verzögert weitergeleitete Daten um ${delayBits} Bit. Berechne die Umlaufzeit des Rings in $\\mu\\text{s}$ (auf 2 Nachkommastellen gerundet).`,
    inputHint: 'Umlaufzeit in µs ohne Einheit (z.B. 22.50).',
    explanation: [
      `Ausbreitungsverzögerung über den gesamten Ring ($N \\cdot d_{\\text{Seg}} = ${N * segM}\\,\\text{m}$): $$t_{\\text{Kabel}} = \\frac{${N * segM}\\,\\text{m}}{2 \\cdot 10^8\\,\\text{m/s}} = ${roundTo(propUs, 2)}\\,\\mu\\text{s}.$$`,
      `Verzögerung durch alle $N = ${N}$ Stationen ($${N * delayBits}$ Bit): $$t_{\\text{Stat}} = \\frac{${N * delayBits}\\,\\text{Bit}}{${rateMbps}\\,\\text{Mbit/s}} = ${roundTo(stationUs, 2)}\\,\\mu\\text{s}.$$`,
      `Gesamte Umlaufzeit: $$t_{\\text{Umlauf}} = t_{\\text{Kabel}} + t_{\\text{Stat}} = ${roundTo(propUs, 2)} + ${roundTo(stationUs, 2)} = ${ans}\\,\\mu\\text{s}.$$`,
    ],
  };
}
