import { TaskData } from '../math/types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[randInt(0, arr.length - 1)];
}

/* -------------------------------------------------------------------------- *
 * 1) TCP Sequenz- & Quittungsnummern (Transportschicht Skript S. 29-36)      *
 *    (Ohne Congestion Control!)                                              *
 * -------------------------------------------------------------------------- */

export function generateTcpSeqAck(): TaskData {
  const isnC = randInt(100, 900) * 10;
  const isnS = randInt(100, 900) * 10;
  const seg1Len = pick([100, 120, 200, 250, 500, 512]);
  const seg2Len = pick([80, 150, 200, 300, 400]);

  const variant = randInt(0, 1);

  if (variant === 0) {
    // 3-Way Handshake + 1st data segment from Client -> ask ACK sent by Server
    const clientDataSeq = isnC + 1;
    const serverAck = clientDataSeq + seg1Len;

    return {
      type: 'datkom_l4_tcp_seq_ack',
      mathQuery: `\\text{ISN}_C = ${isnC}, \\quad \\text{ISN}_S = ${isnS}, \\quad L_1 = ${seg1Len}\\,\\text{Byte}`,
      answer: String(serverAck),
      prompt: `Client $C$ und Server $S$ führen einen regulären TCP Three-Way-Handshake mit den initialen Sequenznummern $\\text{ISN}_C = ${isnC}$ und $\\text{ISN}_S = ${isnS}$ durch. Direkt danach sendet der Client ein Datensegment mit $L_1 = ${seg1Len}\\,\\text{Byte}$ Nutzdaten. Welche **ACK-Nummer** sendet der Server zur Bestätigung dieses Datensegments?`,
      inputHint: 'ACK-Nummer als ganze Zahl (z.B. 1251).',
      explanation: [
        `1. Client $\\to$ Server: $\\text{SYN},\\; \\text{SEQ} = ${isnC}$ (SYN verbraucht 1 Sequenznummer).`,
        `2. Server $\\to$ Client: $\\text{SYN+ACK},\\; \\text{SEQ} = ${isnS},\\; \\text{ACK} = ${isnC + 1}$.`,
        `3. Client $\\to$ Server: $\\text{ACK},\\; \\text{SEQ} = ${isnC + 1},\\; \\text{ACK} = ${isnS + 1}$ (reines ACK verbraucht keine Sequenznummer).`,
        `4. Client $\\to$ Server (Daten): $\\text{SEQ} = ${clientDataSeq}$, Länge $= ${seg1Len}\\,\\text{Byte}$ (Bytes $${clientDataSeq}$ bis $${serverAck - 1}$).`,
        `Der Server erwartet als nächstes Byte die Sequenznummer $$\\text{ACK} = ${clientDataSeq} + ${seg1Len} = ${serverAck}.$$`,
      ],
    };
  }

  // Variant 1: Two consecutive segments from Client, then Server responds with data -> ask Client's ACK
  const cSeq1 = isnC + 1;
  const cSeq2 = cSeq1 + seg1Len;
  const sAckAfter2 = cSeq2 + seg2Len;

  return {
    type: 'datkom_l4_tcp_seq_ack',
    mathQuery: `\\text{ISN}_C = ${isnC}, \\quad L_1 = ${seg1Len}\\,\\text{Byte}, \\quad L_2 = ${seg2Len}\\,\\text{Byte}`,
    answer: String(sAckAfter2),
    prompt: `Nach einem erfolgreichen TCP Three-Way-Handshake (Client startete mit $\\text{ISN}_C = ${isnC}$) sendet der Client unmittelbar hintereinander zwei Datensegmente der Längen $L_1 = ${seg1Len}\\,\\text{Byte}$ und $L_2 = ${seg2Len}\\,\\text{Byte}$. Beide kommen fehlerfrei an. Welche **kumulative ACK-Nummer** sendet der Server zurück?`,
    inputHint: 'ACK-Nummer als ganze Zahl.',
    explanation: [
      `Das SYN-Segment des Clients verbraucht 1 Sequenznummer, daher beginnt das erste Datensegment bei $\\text{SEQ}_1 = ${isnC} + 1 = ${cSeq1}$.`,
      `Das zweite Datensegment beginnt bei $\\text{SEQ}_2 = ${cSeq1} + ${seg1Len} = ${cSeq2}$.`,
      `Nach Empfang beider Segmente bestätigt der Server kumulativ das nächste erwartete Byte:`,
      `$$\\text{ACK} = ${cSeq2} + ${seg2Len} = ${sAckAfter2}.$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 2) TCP Flusskontrolle / Sliding Window (Transportschicht Skript S. 38-47)  *
 * -------------------------------------------------------------------------- */

export function generateTcpFlowControl(): TaskData {
  const variant = randInt(0, 1);

  if (variant === 0) {
    // Receiver side: Advertised Window rwnd = RcvBuffer - (LastByteRcvd - LastByteRead)
    const rcvBuffer = pick([4096, 8192, 12000, 16384]);
    const lastByteRead = randInt(10, 50) * 100;
    const buffered = randInt(5, Math.floor((rcvBuffer - 500) / 100)) * 100;
    const lastByteRcvd = lastByteRead + buffered;
    const rwnd = rcvBuffer - buffered;

    return {
      type: 'datkom_l4_tcp_flow_control',
      mathQuery: `\\text{RcvBuffer} = ${rcvBuffer}\\,\\text{B}, \\quad \\text{LastByteRead} = ${lastByteRead}, \\quad \\text{LastByteRcvd} = ${lastByteRcvd}`,
      answer: String(rwnd),
      prompt: `Ein TCP-Empfänger hat einen Empfangspuffer von $\\text{RcvBuffer} = ${rcvBuffer}\\,\\text{Byte}$. Die Anwendung hat bis Byte $\\text{LastByteRead} = ${lastByteRead}$ gelesen, und der Empfänger hat bis Byte $\\text{LastByteRcvd} = ${lastByteRcvd}$ empfangen. Welches **Advertised Window** ($\\text{rwnd}$, in Byte) meldet der Empfänger im nächsten ACK?`,
      inputHint: 'Fenstergröße in Byte als ganze Zahl (z.B. 3096).',
      explanation: [
        `Im Empfangspuffer befinden sich aktuell ungelesene Daten im Umfang von:`,
        `$$\\text{LastByteRcvd} - \\text{LastByteRead} = ${lastByteRcvd} - ${lastByteRead} = ${buffered}\\,\\text{Byte}.$$`,
        `Der verbleibende freie Platz im Puffer ist das Advertised Window:`,
        `$$\\text{rwnd} = \\text{RcvBuffer} - (\\text{LastByteRcvd} - \\text{LastByteRead}) = ${rcvBuffer} - ${buffered} = ${rwnd}\\,\\text{Byte}.$$`,
      ],
    };
  }

  // Variant 1: Sender side: how many more bytes can the sender transmit without waiting for ACK?
  // Condition: LastByteSent - LastByteAcked <= rwnd  =>  remaining = rwnd - (LastByteSent - LastByteAcked)
  const rwnd = pick([2000, 3000, 4096, 6000, 8192]);
  const lastByteAcked = randInt(10, 50) * 100;
  const inFlight = randInt(2, Math.floor((rwnd - 200) / 100)) * 100;
  const lastByteSent = lastByteAcked + inFlight;
  const canSend = rwnd - inFlight;

  return {
    type: 'datkom_l4_tcp_flow_control',
    mathQuery: `\\text{LastByteAcked} = ${lastByteAcked}, \\quad \\text{LastByteSent} = ${lastByteSent}, \\quad \\text{rwnd} = ${rwnd}\\,\\text{B}`,
    answer: String(canSend),
    prompt: `Bei der TCP-Flusskontrolle (ohne Staukontrolle) gelten beim Sender $\\text{LastByteAcked} = ${lastByteAcked}$, $\\text{LastByteSent} = ${lastByteSent}$ und ein vom Empfänger gemeldetes Fenster $\\text{rwnd} = ${rwnd}\\,\\text{Byte}$. Wie viele zusätzliche Bytes darf der Sender sofort noch versenden, ohne auf eine neue Quittung zu warten?`,
    inputHint: 'Anzahl Bytes als ganze Zahl.',
    explanation: [
      `Die Flusskontrollbedingung auf Senderseite lautet: $\\text{LastByteSent} - \\text{LastByteAcked} \\le \\text{rwnd}$.`,
      `Aktuell unbestätigte Bytes „in flight“: $${lastByteSent} - ${lastByteAcked} = ${inFlight}\\,\\text{Byte}$.`,
      `Noch sendbare Bytes im aktuellen Fenster: $$${rwnd} - ${inFlight} = ${canSend}\\,\\text{Byte}.$$`,
    ],
  };
}

/* -------------------------------------------------------------------------- *
 * 3) Internet-Prüfsumme (16-Bit Einerkomplement, UDP/TCP, Skript S. 49)      *
 * -------------------------------------------------------------------------- */

function hex4(n: number): string {
  return (n & 0xffff).toString(16).toUpperCase().padStart(4, '0');
}

export function generateInternetChecksum(): TaskData {
  // Generate 3 16-bit words whose sum causes at least one wrap-around carry
  const w1 = randInt(0x8000, 0xefff);
  const w2 = randInt(0x8000, 0xefff);
  const w3 = randInt(0x1000, 0x7fff);

  const sum12Raw = w1 + w2;
  const carry1 = sum12Raw >>> 16;
  const sum12 = (sum12Raw & 0xffff) + carry1;

  const sum123Raw = sum12 + w3;
  const carry2 = sum123Raw >>> 16;
  const sumFinal = (sum123Raw & 0xffff) + carry2;

  const checksum = (~sumFinal) & 0xffff;
  const ans = hex4(checksum);

  const variant = randInt(0, 1);
  if (variant === 1) {
    // Variant 1: Receiver-side verification (valid or 1-bit corrupted checksum)
    const isValid = randInt(0, 1) === 1;
    const rxChecksum = isValid ? checksum : checksum ^ (1 << randInt(0, 15));
    const checkRaw = sumFinal + rxChecksum;
    const checkFolded = (checkRaw & 0xffff) + (checkRaw >>> 16);

    return {
      type: 'datkom_l4_checksum',
      examTitle: 'Internet-Prüfsumme (Empfängerprüfung)',
      mathQuery: `W_1 = \\texttt{0x${hex4(w1)}}, \\quad W_2 = \\texttt{0x${hex4(w2)}}, \\quad W_3 = \\texttt{0x${hex4(w3)}}, \\quad \\text{Checksum} = \\texttt{0x${hex4(rxChecksum)}}`,
      answer: isValid ? 'Ja' : 'Nein',
      prompt: `Ein Empfänger erhält die drei 16-Bit-Datenworte $W_1, W_2, W_3$ zusammen mit der 16-Bit-Internet-Prüfsumme. Prüfen Sie mittels Einerkomplement-Addition, ob das Paket als fehlerfrei akzeptiert wird. (Antwort: \`Ja\` oder \`Nein\`)`,
      inputHint: 'Ja oder Nein',
      explanation: [
        `Einerkomplement-Summe der Datenworte: $W_1 + W_2 + W_3 = \\texttt{0x${hex4(sumFinal)}}$.`,
        `Addition der empfangenen Prüfsumme: $\\texttt{0x${hex4(sumFinal)}} + \\texttt{0x${hex4(rxChecksum)}} = \\texttt{0x${hex4(checkFolded)}}$.`,
        isValid
          ? `Da das Ergebnis $\\texttt{0xFFFF}$ (nur Einsen) ist, wird das Paket als **fehlerfrei** akzeptiert (**Ja**).`
          : `Da das Ergebnis $\\texttt{0x${hex4(checkFolded)}} \\neq \\texttt{0xFFFF}$ ist, liegt ein **Übertragungsfehler** vor (**Nein**).`,
      ],
    };
  }

  return {
    type: 'datkom_l4_checksum',
    examTitle: 'Internet-Prüfsumme',
    mathQuery: `W_1 = \\texttt{0x${hex4(w1)}}, \\quad W_2 = \\texttt{0x${hex4(w2)}}, \\quad W_3 = \\texttt{0x${hex4(w3)}}`,
    answer: ans,
    prompt: `Berechnen Sie die 16-Bit-Internet-Prüfsumme (UDP/TCP, Einerkomplement-Summe mit End-Around-Carry und abschließender Bit-Invertierung) über die drei 16-Bit-Worte $W_1, W_2, W_3$. Geben Sie das Ergebnis als 4-stellige Hexadezimalzahl an (ohne $\\texttt{0x}$).`,
    inputHint: '4-stellige Hex-Zahl ohne 0x (z.B. 3A1F).',
    explanation: [
      `1. Addition $W_1 + W_2$: $\\texttt{0x${hex4(w1)}} + \\texttt{0x${hex4(w2)}} = \\texttt{0x${sum12Raw.toString(16).toUpperCase()}}$ ${carry1 ? `$\\xrightarrow{\\text{Übertrag } +1} \\texttt{0x${hex4(sum12)}}$` : `(kein Übertrag)`}.`,
      `2. Addition $+ W_3$: $\\texttt{0x${hex4(sum12)}} + \\texttt{0x${hex4(w3)}} = \\texttt{0x${sum123Raw.toString(16).toUpperCase()}}$ ${carry2 ? `$\\xrightarrow{\\text{Übertrag } +1} \\texttt{0x${hex4(sumFinal)}}$` : `(kein Übertrag)`}.`,
      `3. Einerkomplement (alle 16 Bits invertieren, d.h. $\\texttt{0xFFFF} - \\texttt{0x${hex4(sumFinal)}}$):`,
      `$$\\text{Checksum} = \\texttt{0x${ans}}.$$`,
    ],
  };
}
