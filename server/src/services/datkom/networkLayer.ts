import { TaskData } from '../math/types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

function ipToInt(a: number, b: number, c: number, d: number): number {
  return (((a << 24) >>> 0) + (b << 16) + (c << 8) + d) >>> 0;
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

function prefixMask(prefix: number): number {
  if (prefix === 0) return 0;
  return (0xffffffff << (32 - prefix)) >>> 0;
}

function matchesPrefix(ip: number, net: number, prefix: number): boolean {
  const mask = prefixMask(prefix);
  return ((ip & mask) >>> 0) === ((net & mask) >>> 0);
}

/* -------------------------------------------------------------------------- *
 * 1) IPv4-Subnetting & Longest-Prefix-Match (Übung 7.1 & 7.2)                *
 * -------------------------------------------------------------------------- */

export function generateSubnettingLpm(): TaskData {
  const variant = randInt(0, 2);

  if (variant === 2) {
    // Variant 2 (Zusatzaufgaben 5.3): Required hosts -> longest valid CIDR prefix length
    const hostsNeeded = pick([13, 15, 28, 30, 61, 62, 112, 125, 240, 500]);
    const hostBits = Math.ceil(Math.log2(hostsNeeded + 2)); // +2 for network & broadcast
    const prefixLen = 32 - hostBits;
    const usableHosts = (1 << hostBits) - 2;
    const mask = prefixMask(prefixLen);

    return {
      type: 'datkom_l3_subnetting',
      examTitle: 'Internet Protocol (IP) – Subnetzgröße (VLSM)',
      mathQuery: `\\text{Benötigte Host-Adressen: } ${hostsNeeded}`,
      answer: String(prefixLen),
      prompt: `Ein IPv4-Subnetz muss mindestens **${hostsNeeded} Rechner** adressieren können (abzüglich Netz- und Broadcast-Adresse). Bestimmen Sie die größtmögliche Präfixlänge $p$ (also das kleinstmögliche Subnetz der Form $/p$).`,
      inputHint: 'Präfixlänge als ganze Zahl ohne Schrägstrich (z.B. 26).',
      explanation: [
        `Für ${hostsNeeded} nutzbare Host-Adressen werden mindestens $h$ Host-Bits benötigt mit $2^h - 2 \\ge ${hostsNeeded}$:`,
        `$h = \\lceil \\log_2(${hostsNeeded} + 2) \\rceil = ${hostBits}$ Host-Bits ($2^{${hostBits}} - 2 = ${usableHosts}$ nutzbare Adressen).`,
        `Damit lautet die längste mögliche Präfixlänge: $$p = 32 - ${hostBits} = ${prefixLen} \\quad (\\text{Subnetzmaske: } \\texttt{${intToIp(mask)}}).$$`,
      ],
    };
  }

  if (variant === 0) {
    // Longest-Prefix-Match (Übung 7.2)
    const o1 = pick([134, 137, 141, 192]);
    const o2 = pick([130, 226, 60, 168]);
    const baseThird = pick([128, 144, 160, 192]); // aligned to /20 (multiple of 16)

    // Construct overlapping prefixes inside o1.o2.baseThird.0/20
    const entries: { net: number; prefix: number; iface: number }[] = [
      { net: ipToInt(o1, o2, baseThird, 0), prefix: 20, iface: 1 },
      { net: ipToInt(o1, o2, baseThird, 0), prefix: 21, iface: 2 },
      { net: ipToInt(o1, o2, baseThird + 8, 0), prefix: 22, iface: 3 },
      { net: ipToInt(o1, o2, baseThird + 6, 0), prefix: 23, iface: 4 },
      { net: ipToInt(o1, o2, baseThird + 8, 128), prefix: 25, iface: 5 },
      { net: 0, prefix: 0, iface: 6 },
    ];

    // Shuffle interface numbers so the answer isn't predictable
    const ifaceNums = [1, 2, 3, 4, 5, 6];
    for (let i = ifaceNums.length - 1; i > 0; i--) {
      const j = randInt(0, i);
      [ifaceNums[i], ifaceNums[j]] = [ifaceNums[j], ifaceNums[i]];
    }
    entries.forEach((e, i) => {
      e.iface = ifaceNums[i];
    });

    // Pick a destination IP that matches at least 2 entries (or only default)
    const targetCandidates = [
      ipToInt(o1, o2, baseThird + 7, randInt(10, 240)),   // matches /20, /21, /23 -> /23
      ipToInt(o1, o2, baseThird + 8, randInt(130, 250)),  // matches /20, /22, /25 -> /25
      ipToInt(o1, o2, baseThird + 8, randInt(1, 120)),    // matches /20, /22 -> /22
      ipToInt(o1, o2, baseThird + 2, randInt(1, 250)),    // matches /20, /21 -> /21
      ipToInt(o1, o2, baseThird + 14, randInt(1, 250)),   // matches /20 -> /20
      ipToInt(o1, o2, baseThird + 20, randInt(1, 250)),   // matches /0 only -> /0
    ];
    const destIp = pick(targetCandidates);

    const matching = entries.filter((e) => matchesPrefix(destIp, e.net, e.prefix));
    matching.sort((a, b) => b.prefix - a.prefix);
    const winner = matching[0];

    const tableRows = entries
      .map((e) => `\\texttt{${intToIp(e.net)}/${e.prefix}} & ${e.iface}`)
      .join(' \\\\ ');

    const mathQuery =
      `\\begin{array}{l|c} \\text{Zielnetz} & \\text{Interface} \\\\ \\hline ${tableRows} \\end{array}` +
      `\\quad\\quad \\text{Ziel-IP: } \\texttt{${intToIp(destIp)}}`;

    return {
      type: 'datkom_l3_subnetting',
      examTitle: 'Internet Protocol (IP) – Longest Prefix Match',
      mathQuery,
      answer: String(winner.iface),
      prompt: `Ein Router leitet ein Paket mit der Ziel-IP $\\texttt{${intToIp(destIp)}}$ nach dem Longest-Prefix-Match-Verfahren weiter. Über welches Interface wird das Paket gesendet?`,
      inputHint: 'Interface-Nummer als ganze Zahl (z.B. 4).',
      explanation: [
        `Wir prüfen alle Einträge der Routing-Tabelle, in deren Adressbereich die Ziel-IP $\\texttt{${intToIp(destIp)}}$ liegt:`,
        ...matching.map((m) => {
          const mask = prefixMask(m.prefix);
          const bcast = (m.net | (~mask >>> 0)) >>> 0;
          const rangeStr = m.prefix === 0 ? 'alle IPv4-Adressen (Default-Route)' : `$\\texttt{${intToIp(m.net)}}$–$\\texttt{${intToIp(bcast)}}$`;
          return `$\\texttt{${intToIp(m.net)}/${m.prefix}}$ (Interface ${m.iface}, Bereich: ${rangeStr}) passt — Präfixlänge $${m.prefix}$.`;
        }),
        `Der längste passende Präfix ist $\\texttt{${intToIp(winner.net)}/${winner.prefix}}$ (Länge $${winner.prefix}$) $\\Rightarrow$ **Interface ${winner.iface}**.`,
      ],
    };
  }

  // Variant 1: Compute network address or broadcast address for a CIDR IP (Übung 7.1)
  const prefix = pick([20, 21, 22, 23, 25, 26, 27, 28]);
  const o1 = pick([10, 60, 134, 172, 192]);
  const o2 = pick([16, 60, 130, 168]);
  const o3 = randInt(1, 240);
  const o4 = randInt(1, 254);
  const ip = ipToInt(o1, o2, o3, o4);
  const mask = prefixMask(prefix);
  const netAddr = (ip & mask) >>> 0;
  const bcastAddr = (netAddr | (~mask >>> 0)) >>> 0;
  const askBroadcast = randInt(0, 1) === 1;
  const answer = askBroadcast ? intToIp(bcastAddr) : intToIp(netAddr);

  return {
    type: 'datkom_l3_subnetting',
    examTitle: 'Internet Protocol (IP) – Subnetting',
    mathQuery: `\\texttt{${intToIp(ip)}/${prefix}}`,
    answer,
    prompt: askBroadcast
      ? `Bestimmen Sie die **Broadcast-Adresse** des Subnetzes, in dem die IPv4-Adresse $\\texttt{${intToIp(ip)}/${prefix}}$ liegt.`
      : `Bestimmen Sie die **Netzadresse** des Subnetzes, in dem die IPv4-Adresse $\\texttt{${intToIp(ip)}/${prefix}}$ liegt.`,
    inputHint: 'IPv4-Adresse im Format a.b.c.d (ohne /Präfix).',
    explanation: [
      `Subnetzmaske für $/${prefix}$: $\\texttt{${intToIp(mask)}}$ (${32 - prefix} Host-Bits).`,
      `Bitweises UND liefert die Netzadresse: $\\texttt{${intToIp(ip)}} \\mathbin{\\&} \\texttt{${intToIp(mask)}} = \\texttt{${intToIp(netAddr)}}$.`,
      ...(askBroadcast
        ? [
            `Setzen aller ${32 - prefix} Host-Bits auf $1$ liefert die Broadcast-Adresse: $$\\texttt{${intToIp(bcastAddr)}}.$$`,
          ]
        : [
            `Damit lautet die Netzadresse: $$\\texttt{${intToIp(netAddr)}}.$$`,
          ]),
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 2) IPv4-Fragmentierung (Übung 7.4)                                         *
 * -------------------------------------------------------------------------- */

export function generateIpFragmentation(): TaskData {
  const headerLen = 20;
  const variant = randInt(0, 1);

  if (variant === 1) {
    // Variant 1 (Zusatzaufgaben 6.1): 2-router chain with re-fragmentation!
    const totalLen = pick([1500, 1800, 2000, 2400]);
    const mtu1 = pick([900, 1000, 1200]);
    const mtu2 = pick([500, 576, 620]);

    const payloadTotal = totalLen - headerLen;
    const maxP1 = Math.floor((mtu1 - headerLen) / 8) * 8;
    const maxP2 = Math.floor((mtu2 - headerLen) / 8) * 8;

    interface Frag {
      payload: number;
      total: number;
      offset: number;
      mf: number;
    }

    const fragmentPacket = (pLen: number, baseOffset: number, origMf: number, maxP: number): Frag[] => {
      const out: Frag[] = [];
      let sent = 0;
      while (sent < pLen) {
        const rem = pLen - sent;
        const p = rem > maxP ? maxP : rem;
        const isLastHere = sent + p >= pLen;
        out.push({
          payload: p,
          total: p + headerLen,
          offset: baseOffset + sent / 8,
          mf: isLastHere ? origMf : 1,
        });
        sent += p;
      }
      return out;
    };

    const afterR1 = fragmentPacket(payloadTotal, 0, 0, maxP1);
    const afterR2: Frag[] = [];
    for (const f of afterR1) {
      afterR2.push(...fragmentPacket(f.payload, f.offset, f.mf, maxP2));
    }

    const fragTableR2 = afterR2
      .map((f, i) => `${i + 1} & ${f.total} & ${f.payload} & ${f.mf} & ${f.offset}`)
      .join(' \\\\ ');

    return {
      type: 'datkom_l3_fragmentation',
      examTitle: 'IP-Fragmentierung (2 Router)',
      mathQuery: `\\text{Gesamtlänge} = ${totalLen}\\,\\text{Byte}, \\quad \\text{Header} = 20\\,\\text{Byte}, \\quad \\text{MTU}_1 = ${mtu1}\\,\\text{B}, \\quad \\text{MTU}_2 = ${mtu2}\\,\\text{B}`,
      answer: String(afterR2.length),
      graph: {
        directed: true,
        nodeShape: 'box',
        vertices: ['Sender', 'Router 1', 'Router 2', 'Empfänger'],
        layout: [
          { vertex: 'Sender', x: 0.08, y: 0.5 },
          { vertex: 'Router 1', x: 0.36, y: 0.5 },
          { vertex: 'Router 2', x: 0.64, y: 0.5 },
          { vertex: 'Empfänger', x: 0.92, y: 0.5 },
        ],
        edges: [
          { from: 'Sender', to: 'Router 1', label: `${totalLen} Byte` },
          { from: 'Router 1', to: 'Router 2', label: `MTU ${mtu1}` },
          { from: 'Router 2', to: 'Empfänger', label: `MTU ${mtu2}` },
        ],
      },
      prompt: `Ein Sender schickt ein unfragmentiertes IPv4-Paket mit einer Gesamtlänge von ${totalLen} Byte (20 Byte Header ohne Optionen) über Router 1 ($\\text{MTU} = ${mtu1}\\,\\text{Byte}$) und Router 2 ($\\text{MTU} = ${mtu2}\\,\\text{Byte}$) zum Empfänger. Wie viele IPv4-Fragmente treffen insgesamt beim Empfänger ein?`,
      inputHint: 'Gesamtanzahl der Fragmente als ganze Zahl (z.B. 4).',
      explanation: [
        `Original-Nutzdaten: $${totalLen} - 20 = ${payloadTotal}\\,\\text{Byte}$.`,
        `An Router 1 ($\\text{MTU}_1 = ${mtu1}$): max. Payload pro Fragment $= \\lfloor (${mtu1} - 20)/8 \\rfloor \\cdot 8 = ${maxP1}\\,\\text{Byte}$ $\\Rightarrow$ $${afterR1.length}$ Fragmente (Payloads: ${afterR1.map((f) => `${f.payload}\\,\\text{B}`).join(', ')}).`,
        `An Router 2 ($\\text{MTU}_2 = ${mtu2}$): max. Payload pro Fragment $= \\lfloor (${mtu2} - 20)/8 \\rfloor \\cdot 8 = ${maxP2}\\,\\text{Byte}$. Jedes ankommende Fragment wird bei Bedarf weiter fragmentiert:`,
        `$$\\begin{array}{c|c|c|c|c} \\text{Frag.} & \\text{Total Len} & \\text{Payload} & \\text{MF} & \\text{Offset (8B)} \\\\ \\hline ${fragTableR2} \\end{array}$$`,
        `Insgesamt treffen **$${afterR2.length}$ Fragmente** beim Empfänger ein.`,
      ],
    };
  }

  const totalLen = pick([1500, 2000, 2400, 3000, 3500, 4000]);
  const mtu = pick([500, 560, 640, 700, 800, 1000, 1200]);

  const payloadTotal = totalLen - headerLen;
  const maxPayloadPerFrag = Math.floor((mtu - headerLen) / 8) * 8;

  const fragments: { idx: number; payload: number; total: number; offset: number; mf: number }[] = [];
  let sent = 0;
  let idx = 1;
  while (sent < payloadTotal) {
    const remaining = payloadTotal - sent;
    const payload = remaining > maxPayloadPerFrag ? maxPayloadPerFrag : remaining;
    const mf = sent + payload < payloadTotal ? 1 : 0;
    fragments.push({
      idx,
      payload,
      total: payload + headerLen,
      offset: sent / 8,
      mf,
    });
    sent += payload;
    idx++;
  }

  const last = fragments[fragments.length - 1];
  const askOffset = randInt(0, 1) === 0;

  const fragTable = fragments
    .map((f) => `${f.idx} & ${f.total} & ${f.payload} & ${f.mf} & ${f.offset}`)
    .join(' \\\\ ');

  return {
    type: 'datkom_l3_fragmentation',
    examTitle: 'IP-Fragmentierung',
    mathQuery: `\\text{Total Length} = ${totalLen}\\,\\text{Byte}, \\quad \\text{IP-Header} = 20\\,\\text{Byte}, \\quad \\text{MTU} = ${mtu}\\,\\text{Byte}`,
    answer: askOffset ? String(last.offset) : String(last.total),
    graph: {
      directed: true,
      nodeShape: 'box',
      vertices: ['Sender', 'Router 1', 'Empfänger'],
      layout: [
        { vertex: 'Sender', x: 0.12, y: 0.5 },
        { vertex: 'Router 1', x: 0.50, y: 0.5 },
        { vertex: 'Empfänger', x: 0.88, y: 0.5 },
      ],
      edges: [
        { from: 'Sender', to: 'Router 1', label: `${totalLen} Byte` },
        { from: 'Router 1', to: 'Empfänger', label: `MTU ${mtu}` },
      ],
    },
    prompt: askOffset
      ? `Ein Sender verschickt ein unfragmentiertes IPv4-Paket mit einer Gesamtlänge von ${totalLen} Byte (20 Byte Header ohne Optionen). Router 1 muss das Paket über ein Netzwerk mit $\\text{MTU} = ${mtu}\\,\\text{Byte}$ an den Empfänger weiterleiten. Geben Sie das **Fragment Offset** (in 8-Byte-Einheiten) des **letzten** Fragments an.`
      : `Ein Sender verschickt ein unfragmentiertes IPv4-Paket mit einer Gesamtlänge von ${totalLen} Byte (20 Byte Header ohne Optionen). Router 1 muss das Paket über ein Netzwerk mit $\\text{MTU} = ${mtu}\\,\\text{Byte}$ an den Empfänger weiterleiten. Geben Sie die **Total Length** (inkl. 20 Byte Header, in Byte) des **letzten** Fragments an.`,
    inputHint: 'Ganze Zahl ohne Einheit (z.B. 154).',
    explanation: [
      `Nutzdatenlänge des Originalpakets: $${totalLen} - 20 = ${payloadTotal}\\,\\text{Byte}$.`,
      `Maximale Nutzdaten pro Fragment (muss durch 8 teilbar sein): $$\\left\\lfloor \\frac{${mtu} - 20}{8} \\right\\rfloor \\cdot 8 = ${maxPayloadPerFrag}\\,\\text{Byte}.$$`,
      `Es entstehen $${fragments.length}$ Fragmente:`,
      `$$\\begin{array}{c|c|c|c|c} \\text{Frag.} & \\text{Total Len} & \\text{Payload} & \\text{MF} & \\text{Offset (8B)} \\\\ \\hline ${fragTable} \\end{array}$$`,
      askOffset
        ? `Das letzte Fragment beginnt bei Nutzdaten-Byte $${last.offset * 8}$, also $\\text{Fragment Offset} = \\frac{${last.offset * 8}}{8} = ${last.offset}$.`
        : `Das letzte Fragment hat $${last.payload}\\,\\text{Byte}$ Payload + $20\\,\\text{Byte}$ Header $= ${last.total}\\,\\text{Byte}$ Total Length.`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 3) IPv4-Hex-Header & IPv6-Adressen (Übung 8.1)                             *
 * -------------------------------------------------------------------------- */

function toHexByte(n: number): string {
  return n.toString(16).padStart(2, '0');
}

export function generateIpHeaderIpv6(): TaskData {
  const variant = randInt(0, 1);

  if (variant === 0) {
    // IPv4 Hex-Dump: decode source/dest IP or hop count from TTL (Übung 8.1a)
    const src = [pick([10, 134, 172, 192]), randInt(1, 250), randInt(1, 250), randInt(1, 254)];
    const dst = [pick([5, 8, 93, 137]), randInt(1, 250), randInt(1, 250), randInt(1, 254)];
    const initialTtl = 64;
    const hops = randInt(3, 18);
    const rxTtl = initialTtl - hops;
    const proto = 6; // TCP
    const id = randInt(0x1000, 0xeeff);
    const totalLen = pick([0x0030, 0x003c, 0x0040]);

    const bytes = [
      0x45, 0x00, (totalLen >> 8) & 0xff, totalLen & 0xff,
      (id >> 8) & 0xff, id & 0xff, 0x40, 0x00,
      rxTtl, proto, 0xab, 0xcd,
      src[0], src[1], src[2], src[3],
      dst[0], dst[1], dst[2], dst[3],
    ];
    const words: string[] = [];
    for (let i = 0; i < 20; i += 2) {
      words.push(toHexByte(bytes[i]) + toHexByte(bytes[i + 1]));
    }
    const line1 = `\\texttt{0x0000: ${words.slice(0, 8).join(' ')}}`;
    const line2 = `\\texttt{0x0010: ${words.slice(8, 10).join(' ')} ...}`;

    const askHops = randInt(0, 1) === 0;
    if (askHops) {
      return {
        type: 'datkom_l3_ip_header_ipv6',
        mathQuery: `${line1} \\\\ ${line2}`,
        answer: String(hops),
        prompt: `Gegeben ist der Hex-Dump eines empfangenen IPv4-Headers. Der Sender verwendet eine initiale TTL von $64$. Über wie viele Router (Hops) wurde das Paket weitergeleitet?`,
        inputHint: 'Ganze Zahl (z.B. 7).',
        explanation: [
          `Das TTL-Feld steht im IPv4-Header an Byte-Offset $8$ (9. Byte, erstes Byte des 5. 16-Bit-Worts): $\\texttt{0x${toHexByte(rxTtl)}}$.`,
          `Umrechnung in Dezimal: $\\texttt{0x${toHexByte(rxTtl)}} = ${rxTtl}$.`,
          `Da jeder Router die TTL um $1$ dekrementiert, gilt: $$\\text{Hops} = ${initialTtl} - ${rxTtl} = ${hops}.$$`,
        ],
      };
    }

    return {
      type: 'datkom_l3_ip_header_ipv6',
      mathQuery: `${line1} \\\\ ${line2}`,
      answer: src.join('.'),
      prompt: `Gegeben ist der Hex-Dump eines IPv4-Headers. Bestimme die **Quell-IP-Adresse** (Source IP) in dezimaler Punktnotation.`,
      inputHint: 'IPv4-Adresse im Format a.b.c.d (z.B. 172.23.252.209).',
      explanation: [
        `Die Quell-IP-Adresse liegt im IPv4-Header an den Bytes $12$–$15$ (die letzten beiden 16-Bit-Worte der ersten Zeile): $\\texttt{${words[6]} ${words[7]}}$.`,
        `Umrechnung der 4 Bytes aus Hexadezimal in Dezimal:`,
        `$\\texttt{0x${toHexByte(src[0])}} = ${src[0]}$, $\\texttt{0x${toHexByte(src[1])}} = ${src[1]}$, $\\texttt{0x${toHexByte(src[2])}} = ${src[2]}$, $\\texttt{0x${toHexByte(src[3])}} = ${src[3]}$.`,
        `Quell-IP-Adresse: $$\\texttt{${src.join('.')}}$$`,
      ],
    };
  }

  // Variant 1: Compress a full IPv6 address according to RFC 5952
  const g0 = pick(['2001', 'fe80', 'fd12', '2a00']);
  const g1 = pick(['0db8', '0000', '0042']);
  const g7 = pick(['0001', '00a4', '010f', '1234']);
  const zeroStart = g1 === '0000' ? 1 : 2;
  const zeroLen = randInt(3, 4);
  const groups: string[] = [];
  for (let i = 0; i < 8; i++) {
    if (i === 0) groups.push(g0);
    else if (i === 7) groups.push(g7);
    else if (i >= zeroStart && i < zeroStart + zeroLen) groups.push('0000');
    else groups.push(randInt(1, 0x0fff).toString(16).padStart(4, '0'));
  }
  const fullIpv6 = groups.join(':');

  // Canonical RFC 5952 compression
  const stripped = groups.map((g) => g.replace(/^0+/, '') || '0');
  let bestStart = -1;
  let bestLen = 0;
  let curStart = -1;
  let curLen = 0;
  for (let i = 0; i < 8; i++) {
    if (stripped[i] === '0') {
      if (curStart === -1) curStart = i;
      curLen++;
      if (curLen > bestLen) {
        bestStart = curStart;
        bestLen = curLen;
      }
    } else {
      curStart = -1;
      curLen = 0;
    }
  }
  let compressed: string;
  if (bestLen >= 2) {
    const left = stripped.slice(0, bestStart).join(':');
    const right = stripped.slice(bestStart + bestLen).join(':');
    compressed = `${left}::${right}`;
  } else {
    compressed = stripped.join(':');
  }

  return {
    type: 'datkom_l3_ip_header_ipv6',
    mathQuery: `\\texttt{${fullIpv6}}`,
    answer: compressed,
    prompt: `Kürze die gegebene IPv6-Adresse maximal gemäß den kanonischen Kürzungsregeln (führende Nullen pro Block entfernen, längste Folge aus Null-Blöcken durch $\\texttt{::}$ ersetzen).`,
    inputHint: 'Gekürzte IPv6-Adresse in Kleinbuchstaben (z.B. 2001:db8::1).',
    explanation: [
      `Schritt 1 — Führende Nullen in jedem 16-Bit-Block entfernen: $\\texttt{${stripped.join(':')}}$.`,
      `Schritt 2 — Längste zusammenhängende Folge von ${bestLen} Null-Blöcken (Index ${bestStart} bis ${bestStart + bestLen - 1}) einmalig durch $\\texttt{::}$ ersetzen:`,
      `$$\\texttt{${compressed}}$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 4) Distance-Vector-Routing / Bellman-Ford (Übung 8.4 & Tutorium 8.3)       *
 * -------------------------------------------------------------------------- */

export function generateDistanceVector(): TaskData {
  // Router X has 3 neighbors: A, B, C with direct link costs c(X,A), c(X,B), c(X,C)
  // Targets are D, E, F. Each neighbor sends its distance vector to {D, E, F}.
  const neighbors = ['A', 'B', 'C'];
  const targets = ['D', 'E', 'F'];

  const linkCost: Record<string, number> = {
    A: randInt(1, 9),
    B: randInt(1, 9),
    C: randInt(1, 9),
  };

  const dv: Record<string, Record<string, number>> = {};
  for (const n of neighbors) {
    dv[n] = {};
    for (const t of targets) {
      dv[n][t] = randInt(2, 15);
    }
  }

  const queryTarget = pick(targets);
  const candidates = neighbors.map((n) => ({
    via: n,
    cost: linkCost[n] + dv[n][queryTarget],
  }));
  candidates.sort((a, b) => a.cost - b.cost);
  const best = candidates[0];

  const dvLines = neighbors
    .map(
      (n) =>
        `c(X,${n}) = ${linkCost[n]},\\quad \\text{DV}_{${n}} = \\{(D,${dv[n].D}),\\,(E,${dv[n].E}),\\,(F,${dv[n].F})\\}`,
    )
    .join(' \\\\ ');

  return {
    type: 'datkom_l3_distance_vector',
    examTitle: 'Distance-Vector-Routing (Bellman-Ford)',
    mathQuery: dvLines,
    answer: String(best.cost),
    prompt: `Router $X$ verwendet Distance-Vector-Routing (Bellman-Ford) und empfängt von seinen direkten Nachbarn $A, B, C$ die angegebenen Abstandsvektoren. Berechnen Sie die minimalen Gesamtkosten, die Router $X$ für das Ziel $${queryTarget}$ in seine Routing-Tabelle einträgt.`,
    inputHint: 'Minimale Pfadkosten als ganze Zahl (z.B. 9).',
    explanation: [
      `Nach der Bellman-Ford-Gleichung gilt $D_X(${queryTarget}) = \\min_{v \\in \\{A,B,C\\}} \\{ c(X,v) + D_v(${queryTarget}) \\}$:`,
      ...neighbors.map(
        (n) =>
          `Über Nachbar $${n}$: $c(X,${n}) + D_${n}(${queryTarget}) = ${linkCost[n]} + ${dv[n][queryTarget]} = ${linkCost[n] + dv[n][queryTarget]}$.`,
      ),
      `Minimum: $$D_X(${queryTarget}) = ${best.cost} \\quad (\\text{Next Hop: } ${best.via}).$$`,
    ],
  };
}
