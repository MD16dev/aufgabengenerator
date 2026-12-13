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
 * 1) Nyquist & Shannon (Übung 2.3 & Tutorium 2.5)                            *
 * -------------------------------------------------------------------------- */

export function generateNyquistShannon(): TaskData {
  const variant = randInt(0, 2);

  if (variant === 0) {
    // Variant A: Min bandwidth B from M-QAM and data rate R (Übung 2.3a)
    const bitsPerSymbol = pick([2, 3, 4, 6, 8]); // 4-QAM, 8-QAM, 16-QAM, 64-QAM, 256-QAM
    const M = 1 << bitsPerSymbol;
    const B = pick([5, 10, 15, 20, 25, 40, 50]); // MHz
    const R = 2 * B * bitsPerSymbol; // Mbit/s (exact integer!)

    return {
      type: 'datkom_l1_nyquist_shannon',
      mathQuery: `\\text{Modulation: } ${M}\\text{-QAM}, \\quad R = ${R}\\,\\text{Mbit/s}`,
      answer: String(B),
      prompt: `Eine Netzwerkkarte nutzt ${M}-QAM ($V = ${M}$ Signalstufen) und erreicht eine Datenrate von $R = ${R}\\,\\text{Mbit/s}$. Berechne nach dem Nyquist-Theorem die minimale Bandbreite $B$ des Kanals in $\\text{MHz}$.`,
      inputHint: 'Gib die Bandbreite als ganze Zahl in MHz an (ohne Einheit, z.B. 20).',
      explanation: [
        `Nach dem Nyquist-Theorem gilt für die maximale Datenrate eines rauschfreien Kanals mit Bandbreite $B$ und $V$ Signalstufen:`,
        `$$R = 2 \\cdot B \\cdot \\log_2(V)$$`,
        `Bei ${M}-QAM werden $\\log_2(${M}) = ${bitsPerSymbol}$ Bit pro Symbol (Schritt) codiert.`,
        `Umstellen nach $B$ liefert: $$B = \\frac{R}{2 \\cdot \\log_2(V)} = \\frac{${R}\\,\\text{Mbit/s}}{2 \\cdot ${bitsPerSymbol}} = ${B}\\,\\text{MHz}.$$`,
      ],
    };
  }

  if (variant === 1) {
    // Variant B: Shannon capacity & effective max data rate min(Nyquist, Shannon) (Übung 2.3b / Tutorium 2.5c)
    const B = pick([4, 5, 8, 10, 20, 25]); // MHz
    const snrDb = pick([10, 20, 30, 38, 40]); // dB
    const bitsPerSymbol = pick([4, 6, 8]);
    const V = 1 << bitsPerSymbol;

    const snrLinear = Math.pow(10, snrDb / 10);
    const shannon = B * Math.log2(1 + snrLinear); // Mbit/s
    const nyquist = 2 * B * bitsPerSymbol; // Mbit/s
    const effective = Math.min(shannon, nyquist);
    const ans = roundTo(effective, 2);

    return {
      type: 'datkom_l1_nyquist_shannon',
      mathQuery: `B = ${B}\\,\\text{MHz}, \\quad V = ${V}\\text{ Stufen}, \\quad \\text{SNR}_{\\text{dB}} = ${snrDb}\\,\\text{dB}`,
      answer: ans,
      prompt: `Ein Übertragungskanal besitzt eine Bandbreite von $B = ${B}\\,\\text{MHz}$, nutzt $V = ${V}$ Signalstufen und hat einen Signal-Rausch-Abstand von $\\text{SNR}_{\\text{dB}} = ${snrDb}\\,\\text{dB}$. Berechne die tatsächlich maximal erreichbare Datenrate $\\min(C_{\\text{Nyquist}}, C_{\\text{Shannon}})$ in $\\text{Mbit/s}$ (auf 2 Nachkommastellen gerundet).`,
      inputHint: 'Dezimalzahl in Mbit/s auf 2 Nachkommastellen gerundet (z.B. 99.66).',
      explanation: [
        `Nyquist-Grenze (rauschfrei): $$C_{\\text{Nyquist}} = 2 \\cdot B \\cdot \\log_2(V) = 2 \\cdot ${B} \\cdot ${bitsPerSymbol} = ${nyquist}\\,\\text{Mbit/s}.$$`,
        `Umrechnung des Signal-Rausch-Abstands: $$\\frac{S}{N} = 10^{\\text{SNR}_{\\text{dB}}/10} = 10^{${snrDb / 10}} \\approx ${roundTo(snrLinear, 2)}.$$`,
        `Shannon-Kapazität: $$C_{\\text{Shannon}} = B \\cdot \\log_2\\!\\left(1 + \\frac{S}{N}\\right) = ${B} \\cdot \\log_2(1 + ${roundTo(snrLinear, 2)}) \\approx ${roundTo(shannon, 2)}\\,\\text{Mbit/s}.$$`,
        `Da beide Schranken eingehalten werden müssen, gilt: $$C_{\\max} = \\min(${nyquist},\\, ${roundTo(shannon, 2)}) = ${ans}\\,\\text{Mbit/s}.$$`,
      ],
    };
  }

  // Variant C: Sampling theorem (Audio stream, Übung 2.3d)
  const channels = pick([1, 2, 4, 6]);
  const fMaxKHz = pick([4, 8, 16, 20, 22]);
  const bitsPerSample = pick([8, 12, 16, 24]);
  const rateKbps = channels * 2 * fMaxKHz * bitsPerSample;

  return {
    type: 'datkom_l1_nyquist_shannon',
    mathQuery: `\\text{Kanäle: } ${channels}, \\quad f_{\\max} = ${fMaxKHz}\\,\\text{kHz}, \\quad ${bitsPerSample}\\,\\text{Bit/Abtastwert}`,
    answer: String(rateKbps),
    prompt: `Ein Audio-Stream mit ${channels} ${channels === 1 ? 'Kanal' : 'Kanälen'} enthält Frequenzen bis $f_{\\max} = ${fMaxKHz}\\,\\text{kHz}$. Jeder Abtastwert wird mit ${bitsPerSample} Bit codiert. Berechne nach dem Abtasttheorem die Datenrate in $\\text{kbit/s}$, die mindestens (bzw. strikt) zur verlustfreien Übertragung benötigt wird.`,
    inputHint: 'Ganze Zahl in kbit/s ohne Einheit (z.B. 1920).',
    explanation: [
      `Nach dem Nyquist-Shannon-Abtasttheorem muss mit mindestens $f_s = 2 \\cdot f_{\\max}$ abgetastet werden:`,
      `$$f_s = 2 \\cdot ${fMaxKHz}\\,\\text{kHz} = ${2 * fMaxKHz}\\,\\text{kHz} = ${2 * fMaxKHz * 1000}\\,\\text{Abtastwerte/s je Kanal}.$$`,
      `Multipliziert mit ${bitsPerSample} Bit pro Abtastwert und ${channels} ${channels === 1 ? 'Kanal' : 'Kanälen'}:`,
      `$$R = ${channels} \\cdot 2 \\cdot ${fMaxKHz}\\,\\text{kHz} \\cdot ${bitsPerSample}\\,\\text{Bit} = ${rateKbps}\\,\\text{kbit/s}.$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 2) Latenz, Bandwidth-Delay-Product & Dämpfung in dBm (Übung 2.2)           *
 * -------------------------------------------------------------------------- */

export function generateLatencyBdpDbm(): TaskData {
  const variant = randInt(0, 2);

  if (variant === 0) {
    // Variant A: Propagation delay + bits in flight until 1st bit ACK (Übung 2.2a/b)
    const distKm = pick([100, 150, 200, 300, 400, 600]);
    const medium = pick([
      { name: 'Glasfaser', v: 2e8, vTex: '2 \\cdot 10^8\\,\\text{m/s}' },
      { name: 'Vakuum (Laser)', v: 3e8, vTex: '3 \\cdot 10^8\\,\\text{m/s}' },
    ]);
    const rateGbps = pick([10, 20, 40, 50, 60, 100]); // Gbit/s

    // t_p in seconds = (distKm * 1000) / v
    // RTT = 2 * t_p
    // bits until ACK of 1st bit = RTT * rateGbps * 1e9 bit = RTT * rateGbps * 1000 Mbit
    const tpMs = ((distKm * 1000) / medium.v) * 1e3; // ms
    const mbitInFlight = 2 * tpMs * rateGbps; // since 1 ms * 1 Gbit/s = 1 Mbit!
    const ans = roundTo(mbitInFlight, 2);

    return {
      type: 'datkom_l1_latency_bdp_dbm',
      mathQuery: `d = ${distKm}\\,\\text{km}, \\quad v = ${medium.vTex}, \\quad R = ${rateGbps}\\,\\text{Gbit/s}`,
      answer: ans,
      prompt: `Zwei Stationen im Abstand $d = ${distKm}\\,\\text{km}$ kommunizieren vollduplex über ${medium.name} ($v = ${medium.vTex}$) mit $R = ${rateGbps}\\,\\text{Gbit/s}$. Der Empfänger bestätigt den Empfang jedes Bits sofort ohne Verarbeitungszeit. Wie viele $\\text{Mbit}$ ($1\\,\\text{Mbit} = 10^6\\,\\text{bit}$) kann der Sender übertragen, bis er die Bestätigung des 1. Bits erhält? (Auf 2 Nachkommastellen gerundet.)`,
      inputHint: 'Zahl in Mbit (auf 2 Nachkommastellen gerundet, z.B. 60.00).',
      explanation: [
        `Einfache Ausbreitungsverzögerung (Latenz): $$t_p = \\frac{d}{v} = \\frac{${distKm} \\cdot 10^3\\,\\text{m}}{${medium.vTex}} = ${roundTo(tpMs, 3)}\\,\\text{ms}.$$`,
        `Bis die Bestätigung des 1. Bits beim Sender eintrifft, vergeht die Round-Trip-Time $\\text{RTT} = 2 \\cdot t_p = ${roundTo(2 * tpMs, 3)}\\,\\text{ms}$.`,
        `In dieser Zeit sendet der Sender: $$N = \\text{RTT} \\cdot R = ${roundTo(2 * tpMs, 3)}\\,\\text{ms} \\cdot ${rateGbps}\\,\\text{Gbit/s} = ${ans}\\,\\text{Mbit}.$$`,
      ],
    };
  }

  if (variant === 1) {
    // Variant B: Transmit power P in mW from RX dBm + attenuation dB (Übung 2.2c/d)
    const rxDbm = pick([-40, -30, -20, -10]);
    const lossDb = pick([20, 30, 40, 50, 60]);
    const txDbm = rxDbm + lossDb;
    // Choose combos so txDbm is a clean multiple of 10 (e.g. 0, 10, 20, 30 dBm -> 1, 10, 100, 1000 mW)
    const txMw = Math.pow(10, txDbm / 10);
    const ans = txMw >= 1 ? String(Math.round(txMw)) : roundTo(txMw, 2);

    return {
      type: 'datkom_l1_latency_bdp_dbm',
      mathQuery: `L_{P,\\text{RX}} = ${rxDbm}\\,\\text{dBm}, \\quad A = ${lossDb}\\,\\text{dB}`,
      answer: ans,
      prompt: `Eine Bodenstation benötigt eine Empfangsleistung von mindestens $L_{P,\\text{RX}} = ${rxDbm}\\,\\text{dBm}$. Auf dem Übertragungsweg tritt eine Dämpfung von $A = ${lossDb}\\,\\text{dB}$ auf. Berechne die mindestens erforderliche Sendeleistung $P_{\\text{TX}}$ in Milliwatt ($\\text{mW}$). (Formel: $L_P = 10\\cdot\\log_{10}(P / 1\\,\\text{mW})\\,\\text{dBm}$.)`,
      inputHint: 'Sendeleistung in mW ohne Einheit (z.B. 100).',
      explanation: [
        `In logarithmischer Darstellung werden Dämpfungen einfach addiert:`,
        `$$L_{P,\\text{TX}} = L_{P,\\text{RX}} + A = ${rxDbm}\\,\\text{dBm} + ${lossDb}\\,\\text{dB} = ${txDbm}\\,\\text{dBm}.$$`,
        `Rückrechnung in Milliwatt:`,
        `$$P_{\\text{TX}} = 10^{L_{P,\\text{TX}} / 10}\\,\\text{mW} = 10^{${txDbm / 10}}\\,\\text{mW} = ${ans}\\,\\text{mW}.$$`,
      ],
    };
  }

  // Variant C: Bits on the wire (Speicherkapazität eines Kabels, Tutorium 2.5e)
  const distM = pick([200, 500, 1000, 1500, 2000, 2500]);
  const v = 2e8;
  const rateMbps = pick([10, 20, 50, 100, 200]);
  const tpUs = (distM / v) * 1e6; // µs
  const bitsOnWire = Math.floor((distM / v) * rateMbps * 1e6);

  return {
    type: 'datkom_l1_latency_bdp_dbm',
    mathQuery: `d = ${distM}\\,\\text{m}, \\quad v = 2\\cdot 10^8\\,\\text{m/s}, \\quad R = ${rateMbps}\\,\\text{Mbit/s}`,
    answer: String(bitsOnWire),
    prompt: `Zwei Stationen sind über ein $${distM}\\,\\text{m}$ langes Kabel ($v = 2\\cdot 10^8\\,\\text{m/s}$) verbunden und übertragen mit $R = ${rateMbps}\\,\\text{Mbit/s}$. Wie viele vollständige Bits befinden sich maximal gleichzeitig auf dem Kabel (Speicherkapazität der Leitung)?`,
    inputHint: 'Ganze Zahl in Bit ohne Einheit (z.B. 250).',
    explanation: [
      `Ausbreitungszeit des Signals über die Leitung:`,
      `$$t_L = \\frac{d}{v} = \\frac{${distM}\\,\\text{m}}{2 \\cdot 10^8\\,\\text{m/s}} = ${roundTo(tpUs, 2)}\\,\\mu\\text{s}.$$`,
      `Anzahl der Bits auf der Leitung (Bandwidth-Delay-Product):`,
      `$$N = t_L \\cdot R = ${roundTo(tpUs, 2)}\\,\\mu\\text{s} \\cdot ${rateMbps}\\,\\text{Mbit/s} = ${bitsOnWire}\\,\\text{Bit}.$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 3) Code Division Multiplexing (CDM) (Übung 3.3 & Tutorium 3.1)             *
 * -------------------------------------------------------------------------- */

const WALSH_4: readonly number[][] = [
  [1, 1, 1, 1],
  [1, -1, 1, -1],
  [1, 1, -1, -1],
  [1, -1, -1, 1],
];

function fmtVec(v: number[]): string {
  return `(${v.join(', ')})`;
}

export function generateCDM(): TaskData {
  // Pick two distinct orthogonal Walsh-4 codes
  const idxA = randInt(0, WALSH_4.length - 1);
  let idxB = randInt(0, WALSH_4.length - 2);
  if (idxB >= idxA) idxB++;

  const codeA = WALSH_4[idxA];
  const codeB = WALSH_4[idxB];

  // Convention from Übung 3.3: bit 0 -> +code, bit 1 -> -code
  const encodeBit = (code: number[], bit: number) => code.map((c) => (bit === 0 ? c : -c));

  const variant = randInt(0, 1);

  if (variant === 0) {
    // Superposition of 2 bits per station -> 8-chip received vector
    const bitsA = [randInt(0, 1), randInt(0, 1)];
    const bitsB = [randInt(0, 1), randInt(0, 1)];
    const sigA = [...encodeBit(codeA, bitsA[0]), ...encodeBit(codeA, bitsA[1])];
    const sigB = [...encodeBit(codeB, bitsB[0]), ...encodeBit(codeB, bitsB[1])];
    const sum = sigA.map((v, i) => v + sigB[i]);

    return {
      type: 'datkom_l1_cdm',
      mathQuery: `a = ${fmtVec(codeA)},\\; b = ${fmtVec(codeB)} \\\\ \\text{Daten A: } (${bitsA.join(', ')}), \\quad \\text{Daten B: } (${bitsB.join(', ')})`,
      answer: sum.join(','),
      prompt: `Zwei Stationen nutzen CDM mit den orthogonalen Spreizcodes $a$ und $b$ (Konvention: Bit $0 \\mapsto +c$, Bit $1 \\mapsto -c$). Bestimme die überlagerte Signalfolge (8 Werte), die bei gleichzeitiger Übertragung an der Basisstation ankommt.`,
      inputHint: 'Kommagetrennte Liste der 8 Zahlen (z.B. 0, 2, -2, 0, 2, 0, 0, -2).',
      explanation: [
        `Sendesignal von Station A für $(${bitsA.join(', ')})$: $$s_A = ${fmtVec(sigA)}$$`,
        `Sendesignal von Station B für $(${bitsB.join(', ')})$: $$s_B = ${fmtVec(sigB)}$$`,
        `Elementweise Addition (Überlagerung auf dem Kanal): $$s = s_A + s_B = ${fmtVec(sum)}.$$`,
      ],
    };
  }

  // Variant 1: Decode a 3-bit sequence for Station A from a received superimposed signal
  const bitsA = [randInt(0, 1), randInt(0, 1), randInt(0, 1)];
  const bitsB = [randInt(0, 1), randInt(0, 1), randInt(0, 1)];
  const chunks: number[][] = [];
  const dots: number[] = [];
  for (let i = 0; i < 3; i++) {
    const sA = encodeBit(codeA, bitsA[i]);
    const sB = encodeBit(codeB, bitsB[i]);
    const r = sA.map((v, k) => v + sB[k]);
    chunks.push(r);
    dots.push(r.reduce((acc, v, k) => acc + v * codeA[k], 0));
  }
  const fullReceived = chunks.flat();

  return {
    type: 'datkom_l1_cdm',
    mathQuery: `a = ${fmtVec(codeA)} \\\\ r = ${fmtVec(fullReceived)}`,
    answer: bitsA.join(''),
    prompt: `Eine Basisstation empfängt das überlagerte CDM-Signal $r$ (3 Zeitschlitze à 4 Chips, Konvention: Bit $0 \\mapsto +a$, Bit $1 \\mapsto -a$). Dekodiere die 3-Bit-Nachricht der Station mit Spreizcode $a$.`,
    inputHint: '3-Bit-Folge ohne Leerzeichen (z.B. 101).',
    explanation: [
      `Zur Dekodierung bilden wir für jeden 4-Chip-Block $r_k$ das normierte Skalarprodukt $\\frac{1}{4}\\langle r_k, a\\rangle$ (Ergebnis $+1 \\Rightarrow$ Bit $0$, Ergebnis $-1 \\Rightarrow$ Bit $1$):`,
      ...chunks.map(
        (ch, i) =>
          `Block ${i + 1}: $\\frac{1}{4}\\langle ${fmtVec(ch)}, ${fmtVec(codeA)}\\rangle = \\frac{${dots[i]}}{4} = ${dots[i] / 4} \\Rightarrow$ Bit $${bitsA[i]}$.`,
      ),
      `Dekodierte Bitfolge von Station A: $${bitsA.join('')}$.`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 4) Leitungscodes mit SVG-Signalverlauf (Übung 2.1 & Tutorium 2.2)          *
 * -------------------------------------------------------------------------- */

function encodeLineCode(
  encoding: 'Bi-Phase-S' | 'NRZ-M' | 'RZ' | 'Manchester' | 'AMI',
  bits: string,
  initialLevel: number,
): { levels: number[]; bipolar: boolean; rule: string; efficiency: string } {
  const levels: number[] = [];

  if (encoding === 'Bi-Phase-S') {
    let cur = initialLevel > 0 ? 1 : 0;
    for (const b of bits) {
      // Transition at every bit start
      cur = 1 - cur;
      const firstHalf = cur;
      // Extra transition in bit middle for 0
      if (b === '0') cur = 1 - cur;
      const secondHalf = cur;
      levels.push(firstHalf, secondHalf);
    }
    return {
      levels,
      bipolar: false,
      rule: 'Wechsel an jedem Bitanfang; bei Bit 0 zusätzlich ein Wechsel in der Bitmitte (bei 1 kein Wechsel in der Mitte).',
      efficiency: '50\\% (0,5 Bit/Schritt)',
    };
  }

  if (encoding === 'NRZ-M') {
    let cur = initialLevel > 0 ? 1 : 0;
    for (const b of bits) {
      if (b === '1') cur = 1 - cur;
      levels.push(cur, cur);
    }
    return {
      levels,
      bipolar: false,
      rule: 'Pegelwechsel am Bitanfang genau bei einer 1; bei einer 0 bleibt der Pegel konstant.',
      efficiency: '100\\% (1 Bit/Schritt)',
    };
  }

  if (encoding === 'Manchester') {
    for (const b of bits) {
      if (b === '0') levels.push(1, 0);
      else levels.push(0, 1);
    }
    return {
      levels,
      bipolar: false,
      rule: 'Bit 0 = fallende Flanke (1 → 0 in der Bitmitte), Bit 1 = steigende Flanke (0 → 1 in der Bitmitte).',
      efficiency: '50\\% (0,5 Bit/Schritt)',
    };
  }

  if (encoding === 'RZ') {
    for (const b of bits) {
      levels.push(b === '1' ? 1 : -1, 0);
    }
    return {
      levels,
      bipolar: true,
      rule: 'Bit 1 = +1 in der ersten Bithälfte, Bit 0 = -1 in der ersten Bithälfte; Rückkehr auf 0 in der zweiten Bithälfte.',
      efficiency: '50\\% (0,5 Bit/Schritt)',
    };
  }

  // AMI
  let lastPolarity = initialLevel >= 0 ? 1 : -1;
  for (const b of bits) {
    if (b === '0') {
      levels.push(0, 0);
    } else {
      lastPolarity = -lastPolarity;
      levels.push(lastPolarity, lastPolarity);
    }
  }
  return {
    levels,
    bipolar: true,
    rule: 'Bit 0 = Pegel 0; Bit 1 wechselt alternierend zwischen +1 und -1.',
    efficiency: '100\\% (1 Bit/Schritt)',
  };
}

export function generateLineCodes(): TaskData {
  const encoding = pick(['Bi-Phase-S', 'NRZ-M', 'RZ', 'Manchester', 'AMI'] as const);
  const bits = Array.from({ length: 8 }, () => String(randInt(0, 1))).join('');
  const initialLevel = encoding === 'RZ' ? 0 : encoding === 'AMI' ? pick([-1, 1]) : pick([0, 1]);

  const { levels, bipolar, rule, efficiency } = encodeLineCode(encoding, bits, initialLevel);

  const halfStr = bits
    .split('')
    .map((b, i) => `Bit ${i + 1}: $(${levels[2 * i]},\\,${levels[2 * i + 1]}) \\Rightarrow \\texttt{${b}}$`)
    .join('; ');

  return {
    type: 'datkom_l1_line_codes',
    mathQuery: `\\text{Code: } \\textbf{${encoding}}, \\quad \\text{Länge: } 8\\,\\text{Bit}`,
    answer: bits,
    prompt: `Dekodiere die 8-Bit-Folge aus dem dargestellten **${encoding}**-Signalverlauf. Beachte den eingezeichneten Startpegel vor dem ersten Bit.`,
    inputHint: '8-Bit-Folge ohne Leerzeichen (z.B. 01011001).',
    lineCode: {
      encoding,
      bits,
      initialLevel,
      levels,
      bipolar,
      showInQuestion: true,
    },
    explanation: [
      `Codierregel (${encoding}): ${rule}`,
      `Effizienz je Schritt: ${efficiency}.`,
      `Halbbit-Pegel und dekodierte Bits: ${halfStr}.`,
      `Gesuchte Bitfolge: $$\\texttt{${bits}}$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 5) 8-QAM Konstellationsdiagramm (Tutorium 2.4)                             *
 * -------------------------------------------------------------------------- */

const QAM8_TABLE: readonly { bits: string; phase: number; amp: string }[] = [
  { bits: '000', phase: 0, amp: '0.5' },
  { bits: '001', phase: 0, amp: '1' },
  { bits: '010', phase: 90, amp: '0.5' },
  { bits: '011', phase: 90, amp: '1' },
  { bits: '100', phase: 180, amp: '0.5' },
  { bits: '101', phase: 180, amp: '1' },
  { bits: '110', phase: 270, amp: '0.5' },
  { bits: '111', phase: 270, amp: '1' },
];

export function generateQamModulation(): TaskData {
  const chosen = Array.from({ length: 3 }, () => pick(QAM8_TABLE));
  const bitstream = chosen.map((s) => s.bits).join('');

  const constRows = QAM8_TABLE.map(
    (s) => `\\texttt{${s.bits}} & ${s.phase}^\\circ & ${s.amp}`,
  ).join(' \\\\ ');

  const signalDesc = chosen
    .map((s, i) => `\\text{Symbol } ${i + 1}:\\; \\varphi = ${s.phase}^\\circ,\\; A = ${s.amp}`)
    .join(' \\\\ ');

  return {
    type: 'datkom_l1_qam',
    mathQuery:
      `\\begin{array}{c|c|c} \\text{Triplett} & \\varphi & A \\\\ \\hline ${constRows} \\end{array}` +
      `\\qquad \\begin{aligned} ${signalDesc} \\end{aligned}`,
    answer: bitstream,
    prompt: `Bei einer 8-QAM (3 Bit pro Symbol, $s(t) = A\\sin(2\\pi f t + \\varphi)$) werden nacheinander die drei rechts angegebenen Symbole empfangen. Dekodiere die resultierende 9-Bit-Folge anhand der Konstellationstabelle.`,
    inputHint: '9-Bit-Folge ohne Leerzeichen (z.B. 010101110).',
    explanation: [
      `Jedes 8-QAM-Symbol codiert $\\log_2(8) = 3$ Bit über seine Phase $\\varphi$ und Amplitude $A$:`,
      ...chosen.map(
        (s, i) => `Symbol ${i + 1} ($\\varphi = ${s.phase}^\\circ,\\; A = ${s.amp}$) $\\mapsto \\texttt{${s.bits}}$.`,
      ),
      `Zusammengesetzte 9-Bit-Folge: $$\\texttt{${bitstream}}$$`,
    ],
  };
}
