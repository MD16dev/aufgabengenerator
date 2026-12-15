import type { WikiDiagramId, WikiInfoboxRow, WikiPracticeLink, WikiTable } from './types';

export interface WikiSection {
  heading: string;
  body: string[];
  table?: WikiTable;
  diagram?: WikiDiagramId;
  diagramCaption?: string;
}

export interface WikiExample {
  title: string;
  steps: string[];
}

export interface WikiArticle {
  slug: string;
  title: string;
  moduleId: 'datkom';
  layer: 'intro' | 'l1' | 'l2' | 'l3' | 'l4';
  layerLabel: string;
  summary: string;
  tags: string[];
  infobox: WikiInfoboxRow[];
  sections: WikiSection[];
  example?: WikiExample;
  examTips: string[];
  relatedSlugs: string[];
  practiceTasks: WikiPracticeLink[];
}

export const WIKI_LAYERS: { id: WikiArticle['layer']; label: string; shortLabel: string }[] = [
  { id: 'intro', label: 'Einführung & Grundlagen', shortLabel: 'Einführung' },
  { id: 'l1', label: 'Schicht 1: Bitübertragung', shortLabel: 'Schicht 1' },
  { id: 'l2', label: 'Schicht 2: Sicherung', shortLabel: 'Schicht 2' },
  { id: 'l3', label: 'Schicht 3: Vermittlung', shortLabel: 'Schicht 3' },
  { id: 'l4', label: 'Schicht 4: Transport (ohne Staukontrolle)', shortLabel: 'Schicht 4' },
];

export const DATKOM_WIKI_ARTICLES: WikiArticle[] = [
  // =========================================================================
  // EINFÜHRUNG
  // =========================================================================
  {
    slug: 'schichtenmodell-dienste-protokolle',
    title: 'Schichtenmodell, Dienste & Protokolle',
    moduleId: 'datkom',
    layer: 'intro',
    layerLabel: 'Einführung & Grundlagen',
    summary:
      'Kommunikationssysteme werden in hierarchische Schichten (OSI / Internetmodell) zerlegt. Jede Schicht erbringt vertikal einen **Dienst** für die darüberliegende Schicht und kommuniziert horizontal über ein **Protokoll** mit ihrer Partnerinstanz.',
    tags: ['OSI', 'Dienst', 'Protokoll', 'SAP', 'SDU', 'PDU', 'PCI', 'Dienstprimitive'],
    infobox: [
      { label: 'Kapitel', value: '1 — Einführung' },
      { label: 'Kapselung', value: '$\\text{PDU}_N = \\text{PCI}_N + \\text{SDU}_N$' },
      { label: 'Dienstprimitive', value: 'Request, Indication, Response, Confirm' },
      { label: 'Modelle', value: 'OSI (7 Schichten) / Internet (5 Schichten)' },
    ],
    sections: [
      {
        heading: 'Dienst vs. Protokoll',
        body: [
          'Ein **Dienst** beschreibt *vertikal*, **was** eine Schicht $N$ der Schicht $N+1$ an einem **Dienstzugangspunkt (SAP)** anbietet — ohne zu verraten, wie es intern umgesetzt ist.',
          'Ein **Protokoll** beschreibt *horizontal*, **wie** zwei gleichrangige Instanzen (Peers) derselben Schicht $N$ Nachrichten austauschen, um den Dienst zu realisieren.',
        ],
      },
      {
        heading: 'Kapselung (SDU, PCI, PDU)',
        body: [
          'Übergibt Schicht $N+1$ Nutzdaten an Schicht $N$, heißen diese dort **SDU** (Service Data Unit). Schicht $N$ ergänzt eigene Kontrollinformationen (**PCI**, Header/Trailer) zur **PDU** (Protocol Data Unit). Diese PDU wird für Schicht $N-1$ wiederum zur SDU.',
          'Auf der Empfängerseite läuft der Prozess exakt umgekehrt (**Entkapselung**): Jede Schicht prüft und entfernt ihre eigene PCI (z.B. CRC-Prüfung auf Schicht 2, IP-Header auf Schicht 3) und reicht die SDU nach oben weiter.',
        ],
        diagram: 'osi_encapsulation',
        diagramCaption: 'Kapselung einer Nachricht durch das 5-Schichten-Internetmodell: Jede Schicht fügt eigene Kontrollinformationen (PCI) hinzu.',
      },
      {
        heading: 'OSI-Referenzmodell vs. 5-Schichten-Internetmodell',
        body: [
          'In der Vorlesung wird vorrangig das pragmatische **5-Schichten-Internetmodell** verwendet. Die OSI-Schichten 5 (Sitzung) und 6 (Darstellung) werden im Internet von der Anwendungsschicht übernommen.',
        ],
        table: {
          headers: ['Schicht', 'Name (Internet)', 'PDU-Name', 'Typische Protokolle & Aufgaben'],
          rows: [
            ['5', 'Anwendung', 'Nachricht', 'HTTP, DNS, SMTP, SSH — Anwendungslogik'],
            ['4', 'Transport', 'Segment / Datagramm', 'TCP, UDP, QUIC — Prozess-zu-Prozess, Ports, Flusskontrolle'],
            ['3', 'Vermittlung', 'Paket', 'IPv4, IPv6, ICMP, OSPF, BGP — Routing & globale Adressierung'],
            ['2', 'Sicherung', 'Rahmen (Frame)', 'Ethernet, WLAN, PPP, HDLC, STP — Hop-zu-Hop, MAC, CRC'],
            ['1', 'Bitübertragung', 'Bit / Symbol', 'Leitungscodes, QAM, Glasfaser, Twisted Pair — Signale'],
          ],
        },
      },
      {
        heading: 'Diensteigenschaften & Dienstprimitive',
        body: [
          'Dienste werden nach drei unabhängigen Achsen klassifiziert: **verbindungsorientiert / verbindungslos**, **bestätigt / unbestätigt** und **zuverlässig / unzuverlässig**.',
          'Ein bestätigter Dienst nutzt vier Primitive: **Request** (Auftraggeber $\\to$ Dienst), **Indication** (Dienst $\\to$ Empfänger), **Response** (Empfänger $\\to$ Dienst) und **Confirm** (Dienst $\\to$ Auftraggeber).',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Verbindungsorientiert, aber unzuverlässig?',
      steps: [
        'Ein **Live-Videostream** oder **VoIP-Telefonat** baut zunächst eine Sitzung auf (verbindungsorientiert) und beendet sie am Ende wieder.',
        'Geht unterwegs ein Datenpaket verloren, wird es wegen der strengen Echtzeitanforderung **nicht** erneut übertragen — der Dienst ist also trotz Verbindung **unzuverlässig**.',
      ],
    },
    examTips: [
      'Verbindungsorientiert bedeutet **nicht** automatisch zuverlässig!',
      'Scheinbare Kommunikation läuft horizontal zwischen Peers; tatsächliche Kommunikation läuft vertikal durch den Stack bis zum physischen Medium.',
    ],
    relatedSlugs: ['arq-stop-and-wait-sliding-window', 'tcp-handshake-seq-ack'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_flashcards', label: 'Karteikarten: Einführung üben' },
    ],
  },

  // =========================================================================
  // SCHICHT 1: BITÜBERTRAGUNG
  // =========================================================================
  {
    slug: 'nyquist-shannon-abtasttheorem',
    title: 'Nyquist, Shannon & Abtasttheorem',
    moduleId: 'datkom',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    summary:
      'Das **Nyquist-Theorem** begrenzt die maximale Datenrate eines rauschfreien Kanals durch Bandbreite und Stufenzahl, während das **Shannon-Theorem** die absolute physikalische Kapazitätsgrenze bei Rauschen angibt.',
    tags: ['Nyquist', 'Shannon', 'Bandbreite', 'SNR', 'dB', 'QAM', 'Abtasttheorem', 'PCM'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 1 (Bitübertragung)' },
      { label: 'Nyquist', value: '$C_N = 2 B \\log_2(V)$' },
      { label: 'Shannon', value: '$C_S = B \\log_2(1 + S/N)$' },
      { label: 'SNR-Umrechnung', value: '$S/N = 10^{\\text{SNR}_{\\text{dB}}/10}$' },
    ],
    sections: [
      {
        heading: 'Nyquist-Theorem (rauschfreier Kanal)',
        body: [
          'Auf einem Kanal mit Bandbreite $B$ (in Hz) lassen sich maximal $2B$ Symbole pro Sekunde fehlerfrei übertragen. Besitzt jedes Symbol $V$ unterscheidbare Signalstufen (z.B. $16$-QAM $\\Rightarrow V=16$, also $4$ Bit/Symbol), gilt:',
          '$$C_{\\text{Nyquist}} = 2 \\cdot B \\cdot \\log_2(V)$$',
        ],
      },
      {
        heading: 'Shannon-Kapazität (verrauschter Kanal)',
        body: [
          'Reale Kanäle enthalten thermisches Rauschen. Unabhängig von der Codierung kann keine Übertragung die Shannon-Grenze überschreiten:',
          '$$C_{\\text{Shannon}} = B \\cdot \\log_2\\!\\left(1 + \\frac{S}{N}\\right), \\quad \\frac{S}{N} = 10^{\\text{SNR}_{\\text{dB}}/10}$$',
          'Die tatsächlich maximal erreichbare Datenrate ist immer das **Minimum** beider Schranken: $C_{\\max} = \\min(C_{\\text{Nyquist}},\\, C_{\\text{Shannon}})$.',
        ],
      },
      {
        heading: 'Abtasttheorem (PCM / Digitalisierung)',
        body: [
          'Um ein analoges Signal mit maximaler Frequenz $f_{\\max}$ verlustfrei abzutasten, muss die Abtastfrequenz mindestens $f_s = 2 \\cdot f_{\\max}$ betragen (Beispiel ISDN-Telefonie: $f_{\\max} = 4\\,\\text{kHz} \\Rightarrow 8\\,\\text{kHz} \\cdot 8\\,\\text{Bit} = 64\\,\\text{kbit/s}$).',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: 16-QAM auf einem 20-MHz-Kanal bei 30 dB SNR',
      steps: [
        'Nyquist-Grenze für $B = 20\\,\\text{MHz}$ und $V = 16$ ($\\log_2 16 = 4$ Bit/Symbol): $C_N = 2 \\cdot 20 \\cdot 4 = 160\\,\\text{Mbit/s}$.',
        'Lineares SNR aus $30\\,\\text{dB}$: $S/N = 10^{30/10} = 1000$.',
        'Shannon-Grenze: $C_S = 20 \\cdot \\log_2(1001) \\approx 20 \\cdot 9{,}967 = 199{,}34\\,\\text{Mbit/s}$.',
        'Effektiv erreichbar: $\\min(160,\\, 199{,}34) = 160\\,\\text{Mbit/s}$ (hier begrenzt die Codierung, nicht das Rauschen).',
      ],
    },
    examTips: [
      'Achtung Falle: $\\text{SNR}_{\\text{dB}}$ **immer erst** mit $10^{\\text{dB}/10}$ in das lineare Verhältnis $S/N$ umrechnen — niemals direkt dB in $\\log_2(1 + \\dots)$ einsetzen!',
      'Bei Stereo-Audio ($2$ Kanäle) den Faktor $2$ für die Kanäle nicht vergessen.',
    ],
    relatedSlugs: ['latenz-bdp-daempfung', 'leitungscodes', 'qam-modulation'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l1_nyquist_shannon', label: 'Nyquist & Shannon üben' },
    ],
  },
  {
    slug: 'latenz-bdp-daempfung',
    title: 'Latenz, Bandwidth-Delay-Product & Dämpfung (dBm)',
    moduleId: 'datkom',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    summary:
      'Die **Ausbreitungsverzögerung** bestimmt, wie lange ein Signal unterwegs ist; das **Bandwidth-Delay-Product (BDP)** gibt an, wie viele Bits gleichzeitig auf einer Leitung „in flight“ sein können. Leistungen werden über **dBm** und **dB** additiv verrechnet.',
    tags: ['Latenz', 'BDP', 'Speicherkapazität', 'dBm', 'dB', 'Dämpfung', 'Sendedauer'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 1 (Bitübertragung)' },
      { label: 'Latenz', value: '$t_p = d / v$' },
      { label: 'BDP', value: '$N = t_p \\cdot R$ (bzw. $\\text{RTT} \\cdot R$)' },
      { label: 'Leistungspegel', value: '$L_P = 10\\log_{10}(P / 1\\,\\text{mW})\\,\\text{dBm}$' },
    ],
    sections: [
      {
        heading: 'Latenz vs. Sendedauer',
        body: [
          'Die **Ausbreitungsverzögerung (Latenz)** $t_p = d / v$ hängt nur von der Distanz $d$ und der Signalgeschwindigkeit $v$ ab (ca. $2\\cdot 10^8\\,\\text{m/s}$ in Kupfer/Glasfaser, $3\\cdot 10^8\\,\\text{m/s}$ im Vakuum).',
          'Die **Sendedauer** $t_S = L / R$ hängt von Paketlänge $L$ und Datenrate $R$ ab.',
        ],
      },
      {
        heading: 'Bandwidth-Delay-Product (Speicherkapazität der Leitung)',
        body: [
          'Die Anzahl vollständiger Bits, die sich gleichzeitig auf einer Leitung befinden, ist $N = t_p \\cdot R$. Wartet der Sender auf eine Bestätigung des 1. Bits (Vollduplex), vergeht $\\text{RTT} = 2 t_p$, sodass er $2 t_p \\cdot R$ Bits senden kann.',
        ],
      },
      {
        heading: 'Leistungspegel in dBm & Dämpfung in dB',
        body: [
          'In dBm lassen sich Dämpfungen einfach addieren/subtrahieren: $L_{P,\\text{TX}} = L_{P,\\text{RX}} + A_{\\text{dB}}$. Die Rückrechnung in Milliwatt erfolgt über $P = 10^{L_P / 10}\\,\\text{mW}$.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: Satelliten-Link (Übung 2.2)',
      steps: [
        'Empfangsleistung mind. $-30\\,\\text{dBm}$, Ausbreitungsverlust $45\\,\\text{dB}$ (bei Regen $+10\\,\\text{dB} = 55\\,\\text{dB}$).',
        'Benötigter Sendepegel bei gutem Wetter: $L_{P,\\text{TX}} = -30 + 45 = +15\\,\\text{dBm}$.',
        'Sendeleistung in mW: $P = 10^{15/10}\\,\\text{mW} = 10^{1{,}5}\\,\\text{mW} \\approx 31{,}62\\,\\text{mW}$.',
      ],
    },
    examTips: [
      'Einheiten sauber trennen: $1\\,\\text{Mbit} = 10^6\\,\\text{Bit}$, $1\\,\\text{Byte} = 8\\,\\text{Bit}$.',
      'Merke: $+3\\,\\text{dB} \\approx$ doppelte Leistung, $+10\\,\\text{dB} =$ 10-fache Leistung, $0\\,\\text{dBm} = 1\\,\\text{mW}$.',
    ],
    relatedSlugs: ['nyquist-shannon-abtasttheorem', 'arq-stop-and-wait-sliding-window'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l1_latency_bdp_dbm', label: 'Latenz, BDP & dBm üben' },
    ],
  },
  {
    slug: 'leitungscodes',
    title: 'Leitungscodes (NRZ, Bi-Phase, DBi-Phase, RZ, AMI, Blockcodes)',
    moduleId: 'datkom',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    summary:
      '**Leitungscodes** bilden Bitfolgen auf elektrische oder optische Signalpegel ab. *Differentiell* heißt ein Code, wenn der Bitwert im Pegelwechsel steckt und nicht im Pegel selbst (er übersteht invertierte Signale / vertauschte Adern). Gute Codes sichern **Taktrückgewinnung** und **Gleichstromfreiheit**, oft auf Kosten der Effizienz.',
    tags: ['Leitungscodes', 'NRZ-L', 'NRZ-M', 'NRZ-S', 'Bi-Phase-L', 'Manchester', 'Bi-Phase-M', 'Bi-Phase-S', 'DBi-Phase-M', 'DBi-Phase-S', 'RZ', 'AMI', 'mod. AMI', '4B/5B', '4B/3T'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 1 (Bitübertragung)' },
      { label: 'Effizienz NRZ / AMI', value: '100\\% (1 Schritt je Bit)' },
      { label: 'Effizienz Bi-Phase / RZ', value: '50\\% (2 Schritte je Bit)' },
      { label: 'Effizienz 4B/5B & 4B/3T', value: '80\\% (4B/5B) bzw. 133\\% (4B/3T)' },
    ],
    sections: [
      {
        heading: 'Zweistufig, ein Schritt je Bit (NRZ)',
        body: [
          '**NRZ-L** (Level): `1` = hoher Pegel, `0` = niedriger Pegel über das ganze Bit (2 Pegel, 100\\%, nicht selbsttaktend).',
          '**NRZ-M** (Mark, Vorlesung „Diff. NRZ“): Pegelwechsel am Bitanfang bei `1`, keiner bei `0` (2 Pegel, 100\\%, differentiell, nicht selbsttaktend bei langen Folgen von Nullen).',
          '**NRZ-S** (Space): Pegelwechsel am Bitanfang bei `0`, keiner bei `1` (2 Pegel, 100\\%, differentiell, nicht selbsttaktend bei langen Folgen von Einsen).',
        ],
      },
      {
        heading: 'Zweistufig, zwei Schritte je Bit (Bi-Phase & DBi-Phase)',
        body: [
          '**Bi-Phase-L (Manchester)**: Wechsel in jeder Bitmitte — `1` fällt (hoch nach niedrig, `1 -> 0`), `0` steigt (niedrig nach hoch, `0 -> 1`). 50\\%, selbsttaktend, nicht differentiell. *(Hinweis: IEEE 802.3 definiert Manchester umgekehrt; die Vorlesung und Aufgaben verwenden die ursprüngliche Definition nach G. E. Thomas: `1` fällt, `0` steigt.)*',
          '**Bi-Phase-M**: Wechsel an jedem Bitanfang, bei `1` zusätzlich in der Bitmitte (50\\%, selbsttaktend, differentiell).',
          '**Bi-Phase-S**: Wechsel an jedem Bitanfang, bei `0` zusätzlich in der Bitmitte (50\\%, selbsttaktend, differentiell).',
          '**DBi-Phase-M (Diff. Manchester)**: Wechsel in jeder Bitmitte, bei `0` zusätzlich am Bitanfang (50\\%, selbsttaktend, differentiell; wie bei Token Ring IEEE 802.5).',
          '**DBi-Phase-S**: Wechsel in jeder Bitmitte, bei `1` zusätzlich am Bitanfang (50\\%, selbsttaktend, differentiell).',
        ],
        diagram: 'line_codes_compare',
        diagramCaption: 'Vergleich ausgewählter Leitungscodes auf der Vorlesungs-Bitfolge 10110001101 (kurzer Strich vor Bit 1 = Startpegel davor, nur bei abhängigen Codes).',
      },
      {
        heading: 'Dreistufig (RZ, AMI, mod. AMI) & Blockcodes (4B/5B, 4B/3T)',
        body: [
          '**RZ** (Return to Zero, bipolar): `1` = positiver (`+1`), `0` = negativer (`-1`) Puls in der ersten Bithälfte, danach Nullpegel `0` (3 Pegel, 2 Schritte je Bit, 50\\%, selbsttaktend).',
          '**AMI** (Alternate Mark Inversion): `0` = Nullpegel; `1` = Puls über das ganze Bit, abwechselnd `+1` und `-1` (3 Pegel, 100\\%, nicht selbsttaktend bei langen Nullfolgen).',
          '**mod. AMI** (pseudoternär, ISDN-$S_0$): `1` = Nullpegel; `0` = Puls über das ganze Bit, abwechselnd `+1` und `-1` (AMI mit vertauschten Rollen, 100\\%).',
          '**4B/5B**: Je 4 Datenbits werden per Tabelle auf 5 Codebits abgebildet und mit **NRZ-M** übertragen (80\\%, selbsttaktend durch max. 3 Nullen in Folge; 16 Datenwörter, 8 Steuerzeichen `Q, I, H, J, K, T, R, S`, 8 ungültig).',
          '**4B/3T** (MMS43 im ISDN): Je 4 Datenbits werden als 3 ternäre Symbole (`+`, `0`, `-`) codiert (133\\%, gleichstromfrei). Die Wahl des Codeworts hängt vom Zustand `S1`–`S4` ab (laufende Summe der gesendeten Pegel bleibt zwischen 1 und 4, Start in `S1`).',
        ],
        table: {
          headers: ['Code', 'Pegel / Schritte', 'Effizienz', 'Selbsttaktend?', 'Differentiell?'],
          rows: [
            ['NRZ-L', '2 Pegel, 1 Schritt/Bit', '100\\%', 'Nein', 'Nein'],
            ['NRZ-M / NRZ-S', '2 Pegel, 1 Schritt/Bit', '100\\%', 'Nein (lange 0- bzw. 1-Folgen)', 'Ja'],
            ['Bi-Phase-L (Manchester)', '2 Pegel, 2 Schritte/Bit', '50\\%', 'Ja', 'Nein'],
            ['Bi-Phase-M / Bi-Phase-S', '2 Pegel, 2 Schritte/Bit', '50\\%', 'Ja', 'Ja'],
            ['DBi-Phase-M / DBi-Phase-S', '2 Pegel, 2 Schritte/Bit', '50\\%', 'Ja', 'Ja'],
            ['RZ (bipolar)', '3 Pegel, 2 Schritte/Bit', '50\\%', 'Ja', 'Nein'],
            ['AMI / mod. AMI', '3 Pegel, 1 Schritt/Bit', '100\\%', 'Nein (lange 0- bzw. 1-Folgen)', 'Nein'],
            ['4B/5B (mit NRZ-M)', '2 Pegel, 5 Schritte / 4 Bit', '80\\%', 'Ja (max. 3 Nullen)', 'Ja'],
            ['4B/3T', '3 Pegel, 3 Schritte / 4 Bit', '133\\%', 'Ja', 'Nein (gleichstromfrei)'],
          ],
        },
      },
    ],
    example: {
      title: 'Beispiel: Bitfolge 1011 mit DBi-Phase-M (Diff. Manchester, Startpegel 0)',
      steps: [
        'Vor Bit 1 liegt Pegel `0` an.',
        'Bit 1 (`1`): kein Wechsel am Anfang (`0`), Wechsel in der Mitte (`0 -> 1`) $\\Rightarrow$ `(0, 1)`.',
        'Bit 2 (`0`): Wechsel am Anfang (`1 -> 0`) UND in der Mitte (`0 -> 1`) $\\Rightarrow$ `(0, 1)`.',
        'Bit 3 (`1`): kein Wechsel am Anfang (`1`), Wechsel in der Mitte (`1 -> 0`) $\\Rightarrow$ `(1, 0)`.',
        'Bit 4 (`1`): kein Wechsel am Anfang (`0`), Wechsel in der Mitte (`0 -> 1`) $\\Rightarrow$ `(0, 1)`.',
      ],
    },
    examTips: [
      'Bei **NRZ-M/S**, **Bi-Phase-M/S** und **DBi-Phase-M/S** immer den kurzen **Startpegel-Strich vor Bit 1** beachten!',
      '**Vorsicht bei Namen**: `NRZI` heißt je nach Quelle NRZ-M (FDDI) oder NRZ-S (USB) — Aufgaben verwenden daher immer eindeutig `NRZ-M` oder `NRZ-S`. Bei Manchester verwenden die Aufgaben **Bi-Phase-L** (`1` fällt, `0` steigt) und bei Diff. Manchester **DBi-Phase-M** (Wechsel am Anfang einer `0`).',
      'Typische Zusatzfrage: Gründe für ineffiziente Codes nennen $\\Rightarrow$ **Taktrückgewinnung**, **Gleichstromfreiheit**, **Fehlererkennung**.',
    ],
    relatedSlugs: ['nyquist-shannon-abtasttheorem', 'qam-modulation'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l1_line_codes', label: 'Leitungscodes (SVG-Signal) üben' },
    ],
  },
  {
    slug: 'qam-modulation',
    title: 'Modulation & 8-QAM Konstellationsdiagramm',
    moduleId: 'datkom',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    summary:
      'Bei der **Quadraturamplitudenmodulation (QAM)** werden gleichzeitig **Phase** und **Amplitude** einer Trägerwelle moduliert, um mehrere Bits pro Symbol mit möglichst großem Abstand im Konstellationsdiagramm zu übertragen.',
    tags: ['QAM', 'ASK', 'FSK', 'PSK', 'Konstellationsdiagramm', 'Gray-Code'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 1 (Bitübertragung)' },
      { label: 'Trägersignal', value: '$s(t) = A \\sin(2\\pi f t + \\varphi)$' },
      { label: 'Bits/Symbol', value: '$\\log_2(M)$ bei $M$-QAM' },
    ],
    sections: [
      {
        heading: 'Warum QAM statt reiner PSK?',
        body: [
          'Zwar ist Phasenmodulation (PSK) robuster als Amplitudenmodulation (ASK), aber bei sehr vielen Phasenlagen (z.B. 16-PSK) rücken die Winkel gefährlich dicht zusammen. **QAM** kombiniert mehrere Amplituden- und Phasenstufen und erreicht größere Abstände zwischen den Symbolen.',
        ],
      },
      {
        heading: 'Optimale Anordnung & Gray-Codierung',
        body: [
          'Die Konstellationspunkte sollten möglichst gleichmäßig verteilt sein (maximale Mindestdistanz — z.B. versetzter äußerer Ring um $45^\\circ$ statt übereinander auf denselben Achsen) und per **Gray-Codierung** beschriftet werden, sodass benachbarte Punkte sich nur in **1 Bit** unterscheiden.',
        ],
        diagram: 'qam8_constellation',
        diagramCaption: '8-QAM-Konstellationsdiagramm aus Tutorium 2.4 (2 Amplituden A = 0,5 / 1 × 4 Phasen 0°, 90°, 180°, 270°).',
      },
    ],
    example: {
      title: 'Beispiel: 8-QAM Dekodierung',
      steps: [
        'Bei 8-QAM trägt jedes Symbol $\\log_2(8) = 3$ Bit.',
        'Wird ein Symbol mit Phase $\\varphi = 90^\\circ$ und Amplitude $A = 0{,}5$ empfangen, liest man im Konstellationsdiagramm das zugehörige Triplett (z.B. `010`) ab.',
      ],
    },
    examTips: [
      'Der Phasenwinkel $\\varphi$ wird im I/Q-Diagramm gegen den Uhrzeigersinn von der positiven I-Achse aus gemessen.',
    ],
    relatedSlugs: ['nyquist-shannon-abtasttheorem', 'leitungscodes'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l1_qam', label: '8-QAM Aufgaben üben' },
    ],
  },
  {
    slug: 'code-division-multiplexing',
    title: 'Code Division Multiplexing (CDM)',
    moduleId: 'datkom',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    summary:
      'Bei **CDM** senden mehrere Stationen gleichzeitig auf derselben Frequenz, indem jedes Datenbit mit einem stationsspezifischen, paarweise **orthogonalen Spreizcode** multipliziert wird.',
    tags: ['CDM', 'CDMA', 'Spreizcode', 'Walsh', 'Orthogonalität', 'Near-Far'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 1 (Multiplexing)' },
      { label: 'Orthogonalität', value: '$\\langle a, b \\rangle = \\sum a_i b_i = 0$' },
      { label: 'Dekodierung', value: '$\\frac{1}{m}\\langle r, a \\rangle \\in \\{+1, -1\\}$' },
    ],
    sections: [
      {
        heading: 'Codierung & Überlagerung',
        body: [
          'In der Übungskonvention ($a_i \\in \\{-1, +1\\}$) wird Bit `0` als $+a$ und Bit `1` als $-a$ gesendet. Auf dem Kanal addieren sich die Signalfolgen aller Sender elementweise: $r = s_A + s_B$.',
        ],
      },
      {
        heading: 'Dekodierung per Skalarprodukt',
        body: [
          'Da $\\langle a, b \\rangle = 0$ und $\\langle a, a \\rangle = m$, isoliert der Empfänger das Signal von Sender $A$ durch das normierte Skalarprodukt $\\frac{1}{m}\\langle r, a \\rangle$: Ergebnis $+1 \\Rightarrow$ Bit `0`, Ergebnis $-1 \\Rightarrow$ Bit `1`.',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Überlagerung mit $a = (1, 1, -1, -1)$ und $b = (1, -1, -1, 1)$',
      steps: [
        'Station A sendet Bit `1` $\\Rightarrow s_A = -a = (-1, -1, 1, 1)$.',
        'Station B sendet Bit `0` $\\Rightarrow s_B = +b = (1, -1, -1, 1)$.',
        'Empfangenes Signal: $r = s_A + s_B = (0, -2, 0, 2)$.',
        'Dekodierung für A: $\\frac{1}{4}\\langle (0, -2, 0, 2), (1, 1, -1, -1) \\rangle = \\frac{-4}{4} = -1 \\Rightarrow$ Bit `1`.',
      ],
    },
    examTips: [
      'Klassische Theoriefrage: Probleme bei CDM $\\Rightarrow$ **unterschiedliche Laufzeiten** (Synchronisationsverlust zerstört Orthogonalität) und **unterschiedliche Dämpfungen** (**Near-Far-Problem** $\\Rightarrow$ Sendeleistungsregelung nötig).',
    ],
    relatedSlugs: ['nyquist-shannon-abtasttheorem'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l1_cdm', label: 'CDM Aufgaben üben' },
    ],
  },

  // =========================================================================
  // SCHICHT 2: SICHERUNGSSCHICHT
  // =========================================================================
  {
    slug: 'stuffing-codetransparenz',
    title: 'Bit-Stuffing & Character-Stuffing',
    moduleId: 'datkom',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    summary:
      'Um Rahmenanfang und -ende sicher zu erkennen, ohne dass zufällige Nutzdaten als Rahmenbegrenzung fehlinterpretiert werden (**Codetransparenz**), maskiert die Sicherungsschicht Steuerfolgen durch **Bit-** oder **Character-Stuffing**.',
    tags: ['Bit-Stuffing', 'Character-Stuffing', 'HDLC', 'DLE', 'STX', 'ETX', 'Overhead'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 2 (Framing)' },
      { label: 'HDLC-Flag', value: '`01111110`' },
      { label: 'Max. Overhead Bit-Stuffing', value: '20\\% (nur Einsen)' },
      { label: 'Max. Overhead Char-Stuffing', value: '100\\% (nur DLE)' },
    ],
    sections: [
      {
        heading: 'Bit-Stuffing (HDLC)',
        body: [
          'Beim Standard-Flag `01111110` (6 Einsen) fügt der Sender in den Nutzdaten nach jeweils **fünf aufeinanderfolgenden Einsen (`11111`)** automatisch eine `0` ein. Der Empfänger entfernt nach fünf Einsen das folgende Bit, falls es `0` ist (folgt eine `1`, ist es das Flag).',
        ],
      },
      {
        heading: 'Character-Stuffing (DLE STX / DLE ETX)',
        body: [
          'Rahmen werden durch `DLE STX` eingeleitet und durch `DLE ETX` beendet. Kommt das Zeichen `DLE` in den Nutzdaten vor, wird es verdoppelt (`DLE DLE`). Reine `STX`/`ETX`-Zeichen ohne vorangehendes `DLE` müssen **nicht** verdoppelt werden.',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Bit-Stuffing auf `01111110`',
      steps: [
        'Nutzdaten enthalten sechs Einsen in Folge: `0 11111 1 0`.',
        'Nach den ersten fünf Einsen wird eine `0` eingefügt: `011111010`.',
        'Der Empfänger liest fünf Einsen, sieht die folgende `0`, streicht sie und erhält wieder `01111110`.',
      ],
    },
    examTips: [
      'Beim Bit-Stuffing wird die `0` auch dann eingefügt, wenn das 6. Bit der Nutzdaten ohnehin `0` wäre — sonst könnte der Empfänger beim Entstuffing nicht unterscheiden!',
    ],
    relatedSlugs: ['crc-pruefsumme', 'arq-stop-and-wait-sliding-window'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l2_bit_stuffing', label: 'Bit-Stuffing üben' },
      { moduleId: 'datkom', taskId: 'datkom_l2_char_stuffing', label: 'Character-Stuffing üben' },
    ],
  },
  {
    slug: 'crc-pruefsumme',
    title: 'CRC-Prüfsumme (Cyclic Redundancy Check)',
    moduleId: 'datkom',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    summary:
      '**CRC** ist ein leistungsfähiges Fehlererkennungsverfahren der Sicherungsschicht (z.B. Ethernet FCS), das Nachrichten als Polynome über $\\mathbb{F}_2$ betrachtet und den Divisionsrest modulo eines Generatorpolynoms $G(x)$ als Prüfsumme anhängt.',
    tags: ['CRC', 'Generatorpolynom', 'XOR', 'Fehlererkennung', 'Bündelfehler', 'Trailer'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 2 (Fehlererkennung)' },
      { label: 'Operation', value: 'Polynomdivision mod 2 (XOR)' },
      { label: 'Prüfsummenlänge', value: '$r = \\deg(G)$ Bit' },
      { label: 'Unerkannter Fehler', value: '$E(x) \\equiv 0 \\pmod{G(x)}$' },
    ],
    sections: [
      {
        heading: 'Algorithmus zur CRC-Berechnung',
        body: [
          '1. Bestimme den Grad $r$ des Generatorpolynoms $G(x)$ (Anzahl Bits von $G$ minus 1).',
          '2. Hänge $r$ Nullen an die Nachricht $M$ an: $M\' = M \\cdot x^r$.',
          '3. Dividiere $M\'$ schriftlich modulo 2 (bitweises **XOR** ohne Überträge) durch $G$.',
          '4. Der $r$-Bit-Rest $R$ ist die **CRC-Prüfsumme**. Gesendet wird $T = M \\| R$.',
        ],
      },
      {
        heading: 'Prüfung, Hardware-Schieberegister & Fehlererkennung',
        body: [
          'Der Empfänger dividiert die gesamte empfangene Folge durch $G(x)$. Ist der Rest $0$, wird kein Fehler gemeldet. Ein Fehlerpolynom $E(x) \\neq 0$ bleibt genau dann unerkannt, wenn $G(x)$ ein Teiler von $E(x)$ ist. Insbesondere erkennt jedes Generatorpolynom vom Grad $r$ garantiert **alle Bündelfehler bis Länge $r$**.',
          'Die CRC wird im **Trailer** (am Ende) übertragen, damit der Sender sie in Hardware („on the fly“) mittels eines **Schieberegisters mit XOR-Rückkopplung** berechnen kann, während Header und Nutzdaten bereits auf die Leitung gesendet werden.',
        ],
        diagram: 'crc_shift_register',
        diagramCaption: 'Hardware-Schieberegister für G(x) = x⁴ + x + 1: Rückkopplungs-XORs sitzen genau an den Termen mit Koeffizient 1.',
      },
    ],
    example: {
      title: 'Rechenbeispiel: $M = \\texttt{11000000}$, $G(x) = x^4 + x^2 + 1$ (`10101`)',
      steps: [
        'Grad $r = 4 \\Rightarrow$ 4 Nullen anhängen: `11000000 0000`.',
        'XOR-Division durch `10101`: `11000` $\\oplus$ `10101` = `01101`; nächstes Bit herunterziehen $\\to$ `11010` $\\oplus$ `10101` = `01111` ...',
        'Am Ende bleibt der 4-Bit-Rest `1011`. Übertragene Sequenz: `11000000 1011`.',
      ],
    },
    examTips: [
      'Um einen **unerkannten Fehler** zu konstruieren (Übung 3.4c): Addiere (XOR) einfach das Generatorpolynom $G$ (ggf. verschoben) auf die Nachricht — hat $G$ drei Einsen, kippen genau 3 Bits und der CRC-Rest bleibt identisch!',
    ],
    relatedSlugs: ['hamming-code-fec', 'paritaet-per'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l2_crc', label: 'CRC-Prüfsumme üben' },
    ],
  },
  {
    slug: 'hamming-code-fec',
    title: 'Hamming-Code & Fehlerkorrigierende Codes (FEC)',
    moduleId: 'datkom',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    summary:
      'Der **Hamming-Code** ist ein proaktives Fehlerkorrekturverfahren (FEC) mit minimalem Hamming-Abstand $d = 3$. Er platziert Prüfbits an allen Zweierpotenz-Positionen ($1, 2, 4, 8, \\dots$) und kann damit jeden **1-Bit-Fehler direkt lokalisieren und korrigieren**.',
    tags: ['Hamming-Code', 'FEC', 'Syndrom', 'Hamming-Abstand', 'Fehlerkorrektur'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 2 (FEC)' },
      { label: 'Hamming-Abstand', value: '$d = 3$' },
      { label: 'Erkennbar / Korrigierbar', value: '$d-1 = 2$ / $\\lfloor(d-1)/2\\rfloor = 1$' },
      { label: 'Prüfbit-Positionen', value: '$2^0, 2^1, 2^2, 2^3, \\dots$' },
    ],
    sections: [
      {
        heading: 'Aufbau & Codierung (gerade Parität)',
        body: [
          'Positionen werden **1-basiert** nummeriert. An den Zweierpotenzen $1, 2, 4, 8, \\dots$ stehen die Prüfbits $p_1, p_2, p_4, p_8, \\dots$; alle übrigen Positionen ($3, 5, 6, 7, 9, \\dots$) enthalten die Nutzdatenbits.',
          'Prüfbit $p_{2^k}$ sichert genau alle Positionen, bei denen das $k$-te Bit der Binärdarstellung gesetzt ist (z.B. $p_1$: $1,3,5,7,9,11$; $p_2$: $2,3,6,7,10,11$; $p_4$: $4,5,6,7,12$).',
        ],
      },
      {
        heading: 'Syndrom-Dekodierung',
        body: [
          'Der Empfänger prüft alle Paritätsgruppen erneut. Die **Summe der Positionen aller fehlgeschlagenen Prüfbits** (das Syndrom) ergibt unmittelbar die 1-basierte Position des gekippten Bits!',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Fehlerlokalisierung per Syndrom',
      steps: [
        'Bei der Prüfung einer empfangenen Sequenz verletzen genau $p_1$ (Position 1) und $p_4$ (Position 4) die gerade Parität.',
        'Syndrom $= 1 + 4 = 5 \\Rightarrow$ Bit an Position **5** wurde bei der Übertragung gekippt und wird invertiert.',
      ],
    },
    examTips: [
      'Kombination aus CRC und FEC (Tutorium 3.4d): **Erst CRC über Payload, dann FEC über Payload+CRC**! So korrigiert FEC beim Empfänger zuerst Einzelfehler und CRC erkennt anschließend, ob eine Fehlkorrektur (bei $\\ge 2$ Fehlern) passiert ist.',
    ],
    relatedSlugs: ['crc-pruefsumme', 'paritaet-per'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l2_hamming', label: 'Hamming-Code üben' },
      { moduleId: 'datkom', taskId: 'datkom_l2_fec_codebook', label: 'FEC-Codebuch üben' },
    ],
  },
  {
    slug: 'paritaet-per',
    title: 'Paketfehlerrate (PER) & 2D-Kreuzparität',
    moduleId: 'datkom',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    summary:
      'Die **Paketfehlerrate (PER)** beschreibt die Wahrscheinlichkeit, dass mindestens ein Bit eines Pakets bei gegebener Bitfehlerrate (BER) kippt. Die **2D-Kreuzparität** ordnet Bits in einer Matrix an und sichert jede Zeile und Spalte mit einem Paritätsbit.',
    tags: ['PER', 'BER', 'Paketfehlerrate', 'Kreuzparität', 'Parität'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 2 (Fehlererkennung)' },
      { label: 'PER-Formel', value: '$\\text{PER} = 1 - (1 - \\text{BER})^n$' },
      { label: 'Kreuzparität $d$', value: '$d = 4$ (3 erkennbar, 1 korrigierbar)' },
    ],
    sections: [
      {
        heading: 'Paketfehlerrate (PER)',
        body: [
          'Bei unkorrelierten Bitfehlern mit Wahrscheinlichkeit $\\text{BER}$ kommt ein Paket der Länge $n = 8 \\cdot L_{\\text{Byte}}$ Bits mit Wahrscheinlichkeit $(1 - \\text{BER})^n$ fehlerfrei an. Die Gegenwahrscheinlichkeit ist:',
          '$$\\text{PER} = 1 - (1 - \\text{BER})^n$$',
        ],
      },
      {
        heading: '2D-Kreuzparität',
        body: [
          'Für jede Zeile und jede Spalte wird ein Paritätsbit berechnet (gerade Parität = XOR). Ein einzelner Bitfehler verletzt genau eine Zeile *und* eine Spalte und lässt sich am Schnittpunkt eindeutig korrigieren (Hamming-Abstand $d = 4$; erst 4 Fehler in den Ecken eines Rechtecks bleiben unerkannt).',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: PER für 64-Byte-Paket bei $\\text{BER} = 7\\cdot 10^{-5}$',
      steps: [
        'Bitanzahl: $n = 64 \\cdot 8 = 512\\,\\text{Bit}$.',
        '$\\text{PER} = 1 - (1 - 7\\cdot 10^{-5})^{512} \\approx 1 - 0{,}9648 = 0{,}0352 = 3{,}52\\,\\%$.',
      ],
    },
    examTips: [
      'Paketgröße immer von **Byte in Bit** ($\\times 8$) umrechnen, bevor man in $(1-\\text{BER})^n$ einsetzt!',
    ],
    relatedSlugs: ['crc-pruefsumme', 'hamming-code-fec'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l2_per_parity', label: 'PER berechnen üben' },
      { moduleId: 'datkom', taskId: 'datkom_l2_cross_parity', label: '2D-Kreuzparität üben' },
    ],
  },
  {
    slug: 'arq-stop-and-wait-sliding-window',
    title: 'ARQ: Stop-and-Wait, Go-Back-N, Selective Repeat & HDLC',
    moduleId: 'datkom',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    summary:
      '**ARQ-Verfahren** sichern eine zuverlässige Übertragung durch Quittungen und Wiederholungen. Während **Stop-and-Wait** auf Leitungen mit großem BDP schlecht auslastet, halten **Sliding-Window-Protokolle** (Go-Back-N, Selective Repeat) mehrere Rahmen gleichzeitig unterwegs.',
    tags: ['ARQ', 'Stop-and-Wait', 'Sliding-Window', 'Go-Back-N', 'Selective Repeat', 'HDLC', 'Auslastung'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 2 (Fluss- & Fehlerkontrolle)' },
      { label: 'Auslastung (W)', value: '$\\eta = \\min\\!\\left(1, \\frac{W \\cdot t_S}{t_S + 2 t_p}\\right)$' },
      { label: 'Max. Fenster GBN', value: '$W_S \\le 2^k - 1$' },
      { label: 'Max. Fenster SR', value: '$W_S = W_E \\le 2^{k-1}$' },
    ],
    sections: [
      {
        heading: 'Stop-and-Wait (fehlerfrei & mit BER)',
        body: [
          'Ein vollständiger Zyklus dauert $T_{\\text{Zyklus}} = t_{\\text{Daten}} + t_{\\text{ACK}} + 2 t_p$. Die Nutzdatenrate ist $R_{\\text{Nutz}} = \\frac{L_{\\text{Nutz}}}{T_{\\text{Zyklus}}}$.',
          'Treten Bitfehler (BER) auf und lösen ACK/NAK Wiederholungen aus, ist die Erfolgswahrscheinlichkeit eines Versuchs $p = (1 - \\text{BER})^{L_{\\text{Daten}} + L_{\\text{ACK}}}$, und im Mittel werden $E[N] = 1/p$ Versuche pro Rahmen benötigt.',
        ],
      },
      {
        heading: 'Go-Back-N vs. Selective Repeat',
        body: [
          '**Go-Back-N** (z.B. HDLC): Der Empfänger puffert keine Out-of-Order-Rahmen; bei einem Fehler ab $N(R)$ müssen alle Rahmen ab $N(R)$ erneut gesendet werden. Maximale Fenstergröße: $2^k - 1$.',
          '**Selective Repeat**: Der Empfänger puffert korrekt empfangene Folgerahmen; nur der wirklich verlorene Rahmen wird wiederholt. Maximale Fenstergröße: $2^{k-1}$ (sonst Überschneidung von alten und neuen Sequenznummern).',
        ],
        diagram: 'arq_timeline',
        diagramCaption: 'Weg-Zeit-Vergleich: Stop-and-Wait wartet pro Rahmen eine volle RTT; Sliding Window füllt die Leitung durch Pipelining.',
        table: {
          headers: ['Eigenschaft', 'Stop-and-Wait', 'Go-Back-N', 'Selective Repeat'],
          rows: [
            ['Sendefenster $W_S$', '$1$', '$\\le 2^k - 1$', '$\\le 2^{k-1}$'],
            ['Empfängerpuffer $W_E$', '$1$', '$1$ (verwirft Out-of-Order)', '$\\le 2^{k-1}$ (puffert)'],
            ['Bei 1 Paketverlust', 'Nur verlorenes Paket', 'Verlorenes + alle folgenden', 'Nur verlorenes Paket'],
            ['Quittungen', 'Einzeln', 'Kumulativ ($N(R)$)', 'Selektiv / Einzeln'],
          ],
        },
      },
    ],
    example: {
      title: 'Beispiel: Go-Back-N Auslastung (Tutorium 4.2)',
      steps: [
        'Rahmen $L = 1500\\,\\text{B} = 12000\\,\\text{Bit}$, Rate $R = 6\\,\\text{Mbit/s} \\Rightarrow t_S = 2\\,\\text{ms}$, Latenz $t_p = 30\\,\\text{ms}$.',
        'Bei Stop-and-Wait ($W=1$): $\\eta = \\frac{2}{2 + 60} \\approx 3{,}23\\,\\%$.',
        'Bei $W = 5$: $\\eta = \\frac{5 \\cdot 2}{62} \\approx 16{,}13\\,\\%$. Erst ab $W \\ge 31$ ist der Kanal zu $100\\,\\%$ ausgelastet.',
      ],
    },
    examTips: [
      'Bei **HDLC** quittiert $N(R) = 9$ kumulativ alle Rahmen **bis einschließlich 8** (9 ist der *nächste erwartete* Rahmen!).',
    ],
    relatedSlugs: ['latenz-bdp-daempfung', 'tcp-flusskontrolle-sliding-window'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l2_arq_efficiency', label: 'Stop-and-Wait & Sliding-Window üben' },
      { moduleId: 'datkom', taskId: 'datkom_l2_saw_ber', label: 'Stop-and-Wait mit BER üben' },
    ],
  },
  {
    slug: 'medienzugriff-aloha-csma-tokenring',
    title: 'Medienzugriff: ALOHA, CSMA/CD & Token-Ring',
    moduleId: 'datkom',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    summary:
      'Auf geteilten Medien koordinieren **Medienzugriffsverfahren (MAC)**, wer wann senden darf: zufällig/konkurrenzbasiert (**ALOHA**, **CSMA/CD**) oder deterministisch/kollisionsfrei (**Token-Ring**).',
    tags: ['ALOHA', 'Slotted ALOHA', 'CSMA/CD', 'Kollisionsfenster', 'Token-Ring', 'Ethernet', 'Backoff'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 2 (MAC)' },
      { label: 'Max. Durchsatz ALOHA', value: '$\\frac{1}{2e} \\approx 18{,}4\\,\\%$ / Slotted $\\frac{1}{e} \\approx 36{,}8\\,\\%$' },
      { label: 'CSMA/CD $L_{\\min}$', value: '$L_{\\min} = 2 \\cdot \\frac{d}{v} \\cdot R$' },
    ],
    sections: [
      {
        heading: 'ALOHA & Slotted ALOHA',
        body: [
          'Bei $N$ Stationen und Sendewahrscheinlichkeit $p$ pro Rahmendauer $T$ gilt für **Slotted ALOHA** $S = N p (1-p)^{N-1}$ (Verwundbarkeitsfenster $T$) und für **reines ALOHA** $S = N p (1-p)^{2(N-1)}$ (Verwundbarkeitsfenster $2T$). Optimal ist bei Slotted ALOHA $p^* = 1/N$ (ergibt $S \\to 1/e \\approx 36{,}8\\,\\%$ für $N \\to \\infty$).',
        ],
        diagram: 'aloha_vulnerability',
        diagramCaption: 'Warum Slotted ALOHA den Durchsatz verdoppelt: Die Synchronisation auf feste Slots halbiert das Kollisionsfenster von 2T auf 1T.',
      },
      {
        heading: 'CSMA/CD & Mindestrahmenlänge',
        body: [
          'Damit ein Sender eine Kollision am anderen Kabelende bemerkt, *bevor* er selbst fertig gesendet hat, muss gelten: $t_S \\ge 2 t_p \\Rightarrow L_{\\min} = 2 \\cdot \\frac{d}{v} \\cdot R$. Nach einer Kollision senden die Stationen ein **Jam-Signal** und warten per **Binary Exponential Backoff**.',
        ],
      },
      {
        heading: 'Token-Ring (IEEE 802.5)',
        body: [
          'Nur die Station im Besitz des Tokens darf senden (kollisionsfrei). Die Ring-Umlaufzeit ergibt sich aus Kabellaufzeit plus Stationsverzögerungen: $t_{\\text{Umlauf}} = \\frac{N \\cdot d_{\\text{Seg}}}{v} + \\frac{N \\cdot \\Delta_{\\text{Bit}}}{R}$.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: CSMA/CD Mindestrahmenlänge',
      steps: [
        'Kabel $d = 500\\,\\text{m}$, $v = 2\\cdot 10^8\\,\\text{m/s}$, $R = 100\\,\\text{Mbit/s}$.',
        'RTT $= 2 \\cdot \\frac{500}{2\\cdot 10^8} = 5\\,\\mu\\text{s}$.',
        '$L_{\\min} = 5\\,\\mu\\text{s} \\cdot 100\\,\\text{Mbit/s} = 500\\,\\text{Bit} = \\lceil 500/8 \\rceil = 63\\,\\text{Byte}$.',
      ],
    },
    examTips: [
      'Bei **Fast-Ethernet** (100 Mbit/s) wurde wegen $L_{\\min} = 64\\,\\text{B}$ die max. Kabellänge auf ~200 m verkürzt; bei **Gigabit-Ethernet** war das unpraktikabel $\\Rightarrow$ Carrier Extension bzw. Vollduplex-Switching.',
    ],
    relatedSlugs: ['spanning-tree-protocol'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l2_aloha_csma', label: 'ALOHA, CSMA/CD & Token-Ring üben' },
      { moduleId: 'datkom', taskId: 'datkom_l2_collision_window', label: 'Kollisionsfenster üben' },
    ],
  },
  {
    slug: 'spanning-tree-protocol',
    title: 'Switches, VLANs & Spanning Tree Protocol (STP)',
    moduleId: 'datkom',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    summary:
      'Redundante Layer-2-Switch-Topologien erzeugen ohne Schutz **Broadcast-Stürme**. Das **Spanning Tree Protocol (STP, IEEE 802.1D)** wählt eine **Root Bridge** und blockiert redundante Ports, sodass ein eindeutiger, schleifenfreier Spannbaum entsteht.',
    tags: ['STP', 'Spanning Tree', 'Switch', 'Root Bridge', 'RP', 'DP', 'BL', 'VLAN', 'IEEE 802.1D'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 2 (Switching)' },
      { label: 'Root Bridge', value: 'Kleinste Bridge-ID (Priorität + MAC)' },
      { label: 'IEEE 802.1D Kosten', value: '1G: 4, 100M: 19, 16M: 62, 10M: 100' },
      { label: 'Portrollen', value: 'RP (Root), DP (Designated), BL (Blocking)' },
    ],
    sections: [
      {
        heading: 'STP-Algorithmus in 4 Schritten',
        body: [
          '1. **Root Bridge wählen**: Switch mit der kleinsten Bridge-ID (Priorität + MAC; alle Ports der Root Bridge sind **DP**).',
          '2. **Root Port (RP)**: Jeder andere Switch wählt genau einen Port mit den geringsten Pfadkosten zur Root Bridge (Tie-Break: kleinste Nachbar-Bridge-ID, dann kleinste Port-ID).',
          '3. **Designated Port (DP)**: Auf jedem Segment gewinnt der Switch mit den geringeren Root-Pfadkosten (Tie-Break: kleinste Bridge-ID) den **DP**.',
          '4. **Blocking (BL)**: Alle übrigen Ports werden blockiert — sie leiten keine Nutzdaten weiter, lauschen aber weiter auf BPDUs.',
        ],
        diagram: 'stp_topology',
        diagramCaption: 'STP-Beispiel mit 3 Switches: S1 ist Root Bridge; auf dem redundanten Link S2–S3 gewinnt S2 (Kosten 4 < 19) den DP, S3 blockiert (BL).',
      },
      {
        heading: 'Hub vs. Switch vs. VLAN (IEEE 802.1Q)',
        body: [
          'Ein **Switch** lernt Quell-MAC-Adressen automatisch (**Backward Learning**) und trennt **Kollisionsdomänen** pro Port. **VLANs** trennen zusätzlich **Broadcast-Domänen** logisch per 4-Byte-Tag (12-Bit VLAN-ID) auf Trunk-Ports.',
        ],
        table: {
          headers: ['Gerät / Konzept', 'Schicht', 'Kollisionsdomänen', 'Broadcast-Domänen'],
          rows: [
            ['Hub / Repeater', 'Schicht 1', '1 gemeinsame', '1 gemeinsame'],
            ['Switch (ohne VLAN)', 'Schicht 2', '1 je Port', '1 gemeinsame'],
            ['Switch mit VLANs (802.1Q)', 'Schicht 2', '1 je Port', '1 je VLAN'],
            ['Router', 'Schicht 3', '1 je Port', '1 je Port / Subnetz'],
          ],
        },
      },
    ],
    example: {
      title: 'Beispiel: Redundanter Link zwischen Switch S4 und S6',
      steps: [
        'Angenommen S4 hat Root-Pfadkosten $19$ und S6 hat Root-Pfadkosten $23$, und keiner von beiden nutzt den Link S4–S6 als eigenen Root Port.',
        'Da $19 < 23$, wird der Port an **S4** zum **DP** und der Port an **S6** auf **BL (Blocking)** gesetzt.',
      ],
    },
    examTips: [
      'Jeder Nicht-Root-Switch hat **genau einen** Root Port (RP), und auf jedem Link gibt es **genau einen** Designated Port (DP)!',
      'Um einen bestimmten Switch (z.B. mit Internet-Uplink) als Root Bridge zu erzwingen, setzt man seine **Bridge-Priorität** herab.',
    ],
    relatedSlugs: ['medienzugriff-aloha-csma-tokenring', 'routing-dv-linkstate'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l2_stp', label: 'STP Switch-Netzwerk üben' },
    ],
  },

  // =========================================================================
  // SCHICHT 3: VERMITTLUNGSSCHICHT
  // =========================================================================
  {
    slug: 'ipv4-subnetting-cidr-lpm',
    title: 'IPv4-Subnetting, CIDR & Longest-Prefix-Match',
    moduleId: 'datkom',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    summary:
      '**CIDR** teilt IPv4-Adressen flexibel über Präfixlängen `/p` in Netz- und Hostanteil. Router entscheiden bei überlappenden Routing-Tabellen-Einträgen stets nach dem **Longest-Prefix-Match (LPM)**.',
    tags: ['IPv4', 'CIDR', 'Subnetting', 'LPM', 'Longest-Prefix-Match', 'Netzadresse', 'Broadcast'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 3 (Adressierung & Forwarding)' },
      { label: 'Adresslänge', value: '32 Bit (4 Oktette)' },
      { label: 'Nutzbare Hosts', value: '$2^{32-p} - 2$' },
      { label: 'Default-Route', value: '`0.0.0.0/0`' },
    ],
    sections: [
      {
        heading: 'Netzadresse & Broadcast-Adresse',
        body: [
          'Bei einem Präfix `/p` sind die ersten $p$ Bits fest (Netzanteil) und die letzten $32-p$ Bits variabel (Hostanteil). Alle Host-Bits $= 0$ ergibt die **Netzadresse**, alle Host-Bits $= 1$ die **Broadcast-Adresse**.',
        ],
      },
      {
        heading: 'Longest-Prefix-Match (LPM)',
        body: [
          'Trifft ein Paket mit Ziel-IP $z$ am Router ein, prüft dieser alle Einträge der Routing-Tabelle auf Präfix-Übereinstimmung (`(z & mask) == net`). Passen mehrere Einträge (z.B. `/20`, `/23` und `/0`), gewinnt immer der Eintrag mit der **größten Präfixlänge** (hier `/23`).',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Gehört `60.60.24.33` in `60.60.16.0/20`?',
      steps: [
        'Bei `/20` bleiben die ersten 16 Bit (`60.60`) fest, im 3. Oktett sind die oberen 4 Bit fest und die unteren 4 Bit frei ($2^4 = 16$ Werte).',
        'Der Bereich für das 3. Oktett ist $16$ bis $16 + 15 = 31$.',
        'Da $24 \\in [16, 31]$, liegt `60.60.24.33` im Subnetz `60.60.16.0/20`!',
      ],
    },
    examTips: [
      'Die Blockgröße im kritischen Oktett ist einfach $2^{8 - (p \\bmod 8)}$ (z.B. `/21` $\\Rightarrow 2^3 = 8$, `/22` $\\Rightarrow 4$, `/23` $\\Rightarrow 2$).',
    ],
    relatedSlugs: ['nat-napt', 'ipv4-fragmentierung-pmtud', 'ipv4-header-ipv6'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l3_subnetting', label: 'Subnetting & LPM üben' },
    ],
  },
  {
    slug: 'nat-napt',
    title: 'NAT & NAPT (Network Address & Port Translation)',
    moduleId: 'datkom',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    summary:
      '**NAT / NAPT** erlaubt es einem gesamten lokalen Netzwerk mit privaten IPv4-Adressen (RFC 1918), sich eine einzige öffentliche IPv4-Adresse zu teilen, indem der NAT-Router Quell-IP und Quell-Port umschreibt und in einer Abbildungstabelle speichert.',
    tags: ['NAT', 'NAPT', 'Portweiterleitung', 'RFC 1918', 'Private IP'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 3 / 4 (Grenze)' },
      { label: 'Private Netze', value: '`10/8`, `172.16/12`, `192.168/16`' },
      { label: 'Schlüssel', value: '(IP global, Port global) eindeutig' },
    ],
    sections: [
      {
        heading: 'Funktionsweise & Port-Kollisionen',
        body: [
          'Sendet ein interner Host ein Paket ins Internet, ersetzt der NAT-Router die private Quell-IP durch seine globale IP. Ist der lokale Quell-Port noch nicht in der NAT-Tabelle belegt, kann er 1:1 als globaler Port übernommen werden; **bei einer Kollision** muss der Router einen freien globalen Port wählen.',
          'Für eingehende Antwortpakete schlägt der Router `(IP global, Port global)` in der Tabelle nach und übersetzt zurück auf `(IP lokal, Port lokal)`.',
        ],
        diagram: 'nat_diagram',
        diagramCaption: 'NAPT-Übersetzung am Router: Private Adresse und Port werden auf die globale Router-IP und einen eindeutigen globalen Port abgebildet.',
      },
      {
        heading: 'Erreichbarkeit von außen (Port Forwarding)',
        body: [
          'Ohne vorherigen ausgehenden Verkehr kennt die NAT-Tabelle keinen Eintrag. Für dauerhaften Zugriff auf interne Server (z.B. NAS/Webserver) muss eine statische **Portweiterleitung** konfiguriert werden.',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Port-Kollision in der NAT-Tabelle',
      steps: [
        'Host `172.16.1.37:3035` hat bereits den globalen Port `3035` belegt.',
        'Will nun `172.16.1.52:3035` ebenfalls eine Verbindung öffnen, darf `3035` nicht erneut global vergeben werden $\\Rightarrow$ der NAT-Router weist z.B. Port `3036` zu.',
      ],
    },
    examTips: [
      'NAT verletzt streng genommen das Schichtenprinzip, weil ein Schicht-3-Router Schicht-4-Portnummern (und die TCP/UDP-Prüfsumme!) verändert.',
    ],
    relatedSlugs: ['ipv4-subnetting-cidr-lpm', 'ipv4-header-ipv6'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l3_nat_table', label: 'NAT-Tabelle üben' },
    ],
  },
  {
    slug: 'ipv4-fragmentierung-pmtud',
    title: 'IPv4-Fragmentierung & Path MTU Discovery (IPv6)',
    moduleId: 'datkom',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    summary:
      'Ist ein IPv4-Paket größer als die **MTU** des ausgehenden Links, zerlegt der Router es in Fragmente (Nutzdaten durch 8 teilbar). **IPv6** verbietet Router-Fragmentierung und setzt stattdessen auf **Path MTU Discovery (PMTUD)**.',
    tags: ['Fragmentierung', 'MTU', 'Fragment Offset', 'MF', 'PMTUD', 'IPv6', 'ICMPv6'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 3 (IPv4 / IPv6)' },
      { label: 'Max. Payload/Frag.', value: '$\\lfloor(\\text{MTU} - 20)/8\\rfloor \\cdot 8$' },
      { label: 'Offset-Einheit', value: '8 Byte (Faktor 8!)' },
      { label: 'Reassemblierung', value: 'Nur am Zielhost!' },
    ],
    sections: [
      {
        heading: 'IPv4-Fragmentierung Schritt für Schritt',
        body: [
          '1. Nutzdaten des Originalpakets: $P = \\text{Total Length} - 20$ (ohne IP-Optionen).',
          '2. Maximale Nutzdaten pro Fragment (muss Vielfaches von 8 sein!): $P_{\\max} = \\lfloor (\\text{MTU} - 20) / 8 \\rfloor \\cdot 8$.',
          '3. Jedes Fragment erhält einen eigenen 20-Byte-Header, dieselbe **Identification**, das Flag **MF = 1** (außer das letzte: **MF = 0**) und das **Fragment Offset** $= \\text{Startbyte} / 8$.',
        ],
      },
      {
        heading: 'Path MTU Discovery (IPv6)',
        body: [
          'In IPv6 verwirft ein Router zu große Pakete und sendet **ICMPv6 „Packet Too Big“** mit seiner Link-MTU zurück. Der Sender passt seine Paketgröße schrittweise auf das Minimum aller Link-MTUs entlang des Pfades an.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: 1500-Byte-Paket auf MTU = 640 Byte (Übung 7.4)',
      steps: [
        'Nutzdaten gesamt: $1500 - 20 = 1480\\,\\text{Byte}$.',
        'Max. Nutzdaten pro Fragment: $\\lfloor (640 - 20)/8 \\rfloor \\cdot 8 = 77 \\cdot 8 = 616\\,\\text{Byte}$.',
        'Frag. 1: Payload $616$, Total $636$, MF $= 1$, Offset $= 0$.',
        'Frag. 2: Payload $616$, Total $636$, MF $= 1$, Offset $= 616 / 8 = 77$.',
        'Frag. 3: Payload $1480 - 1232 = 248$, Total $268$, MF $= 0$, Offset $= 1232 / 8 = 154$.',
      ],
    },
    examTips: [
      'Achtung Falle: **Router reassemblieren niemals!** Kommen 3 Fragmente à 500 B an einem Link mit MTU 1500 B an, sendet der Router weiterhin **3 Fragmente** weiter.',
      'Blockiert eine Firewall alle ICMPv6-Nachrichten, bricht PMTUD zusammen (**Path MTU Black Hole**).',
    ],
    relatedSlugs: ['ipv4-header-ipv6', 'ipv4-subnetting-cidr-lpm'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l3_fragmentation', label: 'IPv4-Fragmentierung üben' },
      { moduleId: 'datkom', taskId: 'datkom_l3_pmtud', label: 'Path MTU Discovery üben' },
    ],
  },
  {
    slug: 'ipv4-header-ipv6',
    title: 'IPv4-Hex-Header & IPv6-Adressierung',
    moduleId: 'datkom',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    summary:
      'Der 20-Byte-**IPv4-Header** enthält u.a. TTL, Protokoll und Quell-/Ziel-IP. **IPv6** vergrößert den Adressraum auf 128 Bit, vereinfacht den Header auf feste 40 Byte (ohne Header-Prüfsumme) und nutzt kanonische Hex-Kürzungsregeln.',
    tags: ['IPv4', 'Hex-Dump', 'TTL', 'IPv6', 'RFC 5952', 'SLAAC', 'NDP'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 3 (IP)' },
      { label: 'IPv4 TTL-Offset', value: 'Byte 8 (9. Byte)' },
      { label: 'IPv4 Src / Dst IP', value: 'Bytes 12–15 / Bytes 16–19' },
      { label: 'IPv6 Basisheader', value: '40 Byte fix (ohne Checksum)' },
    ],
    sections: [
      {
        heading: 'IPv4-Header im Hex-Dump lesen',
        body: [
          'Byte 0: `45` (Version 4, IHL = 5 $\\Rightarrow$ 20 Byte). Bytes 2–3: Total Length. Byte 8: **TTL** (Hops = Initial-TTL minus beobachtete TTL). Byte 9: **Protocol** (`06` = TCP, `11` = UDP, `01` = ICMP). Bytes 12–15: **Source IP**; Bytes 16–19: **Destination IP**.',
        ],
        diagram: 'ipv4_header',
        diagramCaption: 'Aufbau des 20-Byte-IPv4-Basisheaders (5 Zeilen à 32 Bit / 4 Byte).',
      },
      {
        heading: 'IPv4 vs. IPv6 im direkten Vergleich',
        body: [
          'IPv6 wurde nicht nur wegen der Adressknappheit entworfen, sondern entschlackt den Basisheader für schnelleres Hardware-Forwarding.',
        ],
        table: {
          headers: ['Merkmal', 'IPv4', 'IPv6'],
          rows: [
            ['Adresslänge', '32 Bit (~4,3 Mrd.)', '128 Bit ($3{,}4 \\cdot 10^{38}$)'],
            ['Basisheader', '20–60 Byte (variabel)', '40 Byte fix (+ Extension Header)'],
            ['Header-Prüfsumme', 'Ja (jeder Router neu)', 'Entfällt komplett'],
            ['Fragmentierung', 'Sender & Router', 'Nur Sender (Path MTU Discovery)'],
            ['Broadcast / ARP', 'Broadcast + ARP', 'Kein Broadcast — Multicast + NDP/SLAAC'],
          ],
        },
      },
      {
        heading: 'IPv6-Kürzungsregeln & Sonderadressen',
        body: [
          'In jedem der acht 16-Bit-Blöcke werden führende Nullen gestrichen (`0db8` $\\to$ `db8`). Genau **einmal** darf die längste Folge aus Null-Blöcken durch `::` ersetzt werden.',
          'Wichtige Präfixe: `::1` (Loopback), `fe80::/10` (Link-Local), `ff00::/8` (Multicast), `::ffff:0:0/96` (IPv4-mapped IPv6).',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Hex-Bytes `ac17 fcd1` in IPv4 umrechnen',
      steps: [
        '`0xac` $= 10 \\cdot 16 + 12 = 172$, `0x17` $= 23$, `0xfc` $= 252$, `0xd1` $= 209$.',
        'Ergebnis: `172.23.252.209`.',
      ],
    },
    examTips: [
      'In IPv6 darf `::` höchstens **einmal** pro Adresse vorkommen, sonst ist die Länge der ausgelassenen Blöcke mehrdeutig!',
    ],
    relatedSlugs: ['ipv4-fragmentierung-pmtud', 'arp-icmp-traceroute'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l3_ip_header_ipv6', label: 'IPv4-Hex & IPv6 üben' },
    ],
  },
  {
    slug: 'arp-icmp-traceroute',
    title: 'ARP, ICMP & Traceroute',
    moduleId: 'datkom',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    summary:
      '**ARP** löst lokale IPv4-Adressen in MAC-Adressen auf, während **ICMP** Steuer- und Fehlermeldungen transportiert — die Grundlage für **ping** und **traceroute**.',
    tags: ['ARP', 'ICMP', 'Traceroute', 'TTL', 'Broadcast', 'MAC'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 2/3 (ARP) & Schicht 3 (ICMP)' },
      { label: 'ARP-Request', value: 'Layer-2-Broadcast' },
      { label: 'ARP-Reply', value: 'Layer-2-Unicast' },
      { label: 'Traceroute', value: 'TTL = 1, 2, 3, … → ICMP Time Exceeded' },
    ],
    sections: [
      {
        heading: 'ARP über mehrere Router',
        body: [
          'Liegt das Ziel in einem anderen Subnetz, fragt der Sender per ARP **nicht** nach dem Endziel, sondern nach der MAC-Adresse seines **Default-Gateways (Next Hop)**. An jedem Hop wechseln die MAC-Adressen, während Quell- und Ziel-IP Ende-zu-Ende konstant bleiben.',
        ],
      },
      {
        heading: 'Funktionsweise von Traceroute',
        body: [
          'Der Sender verschickt Probes mit $\\text{TTL} = 1, 2, 3, \\dots$. Der $k$-te Router dekrementiert TTL auf $0$, verwirft das Paket und antwortet mit **ICMP Time Exceeded** (seine eigene IP als Absender). Erst das Endziel antwortet mit **ICMP Port Unreachable** (UDP) bzw. Echo Reply.',
        ],
      },
    ],
    example: {
      title: 'Beispiel: Traceroute über 2 Router (A – R1 – R2 – B)',
      steps: [
        'Probe 1 (`TTL=1`): R1 antwortet mit `ICMP Time Exceeded`.',
        'Probe 2 (`TTL=2`): R1 leitet mit `TTL=1` weiter, R2 antwortet mit `ICMP Time Exceeded`.',
        'Probe 3 (`TTL=3`): erreicht B $\\Rightarrow$ B antwortet mit `ICMP Port Unreachable`.',
      ],
    },
    examTips: [
      'Bei leeren ARP-Caches auf einer Kette mit $k$ Routern (= $k+1$ Links) sind genau $k+1$ ARP-Requests nötig.',
    ],
    relatedSlugs: ['ipv4-header-ipv6', 'ipv4-subnetting-cidr-lpm'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l3_arp_traceroute', label: 'ARP & Traceroute üben' },
    ],
  },
  {
    slug: 'routing-dv-linkstate',
    title: 'Routing: Distance-Vector (Bellman-Ford) & Link-State (Dijkstra / OSPF)',
    moduleId: 'datkom',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    summary:
      'Routing-Protokolle bestimmen günstige Pfade durch komplexe Netze. **Distance-Vector** (Bellman-Ford, z.B. RIP) tauscht nur Abstandsvektoren mit Nachbarn aus; **Link-State** (Dijkstra, z.B. OSPF) flutet die gesamte Topologie.',
    tags: ['Routing', 'Distance-Vector', 'Bellman-Ford', 'Link-State', 'Dijkstra', 'OSPF', 'BGP', 'Count-to-Infinity'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 3 (Routing)' },
      { label: 'Bellman-Ford', value: '$D_x(y) = \\min_v \\{c(x,v) + D_v(y)\\}$' },
      { label: 'Link-State', value: 'LSA-Flooding + Dijkstra' },
      { label: 'Inter-AS', value: 'BGP (Path-Vector, Policy-basiert)' },
    ],
    sections: [
      {
        heading: 'Distance-Vector & Count-to-Infinity',
        body: [
          'Jeder Router aktualisiert seine Tabelle per Bellman-Ford aus den Vektoren direkter Nachbarn. Bei einem Link-Ausfall kann das **Count-to-Infinity-Problem** auftreten; Gegenmaßnahmen sind **Split Horizon** und **Poison Reverse**.',
        ],
      },
      {
        heading: 'Link-State (OSPF) & Inter-AS (BGP)',
        body: [
          'Bei **OSPF** flutet jeder Router seine Link-Kosten als LSAs in der Area und berechnet per **Dijkstra** den Kürzeste-Wege-Baum (bei Gleichstand: ECMP Load Balancing). Zwischen Autonomen Systemen wird **BGP** (Path-Vector) eingesetzt, da Skalierbarkeit und geschäftliche Policies entscheidend sind.',
        ],
        table: {
          headers: ['Merkmal', 'Distance-Vector (RIP)', 'Link-State (OSPF)', 'Path-Vector (BGP)'],
          rows: [
            ['Einsatzbereich', 'Intra-AS (IGP)', 'Intra-AS (IGP)', 'Inter-AS (EGP)'],
            ['Algorithmus', 'Bellman-Ford (dezentral)', 'Dijkstra (globale Sicht)', 'Policy + AS-Pfad'],
            ['Austausch', 'Abstandsvektor an Nachbarn', 'LSAs im ganzen Netz fluten', 'Erreichbare Präfixe + AS-Path'],
            ['Schleifenschutz', 'Split Horizon / Poison Reverse', 'Globale Topologie', 'Eigene ASN im AS-Path verwerfen'],
          ],
        },
      },
    ],
    example: {
      title: 'Beispiel: Bellman-Ford Update an Router X für Ziel F',
      steps: [
        'Nachbar A ($c(X,A)=2$) meldet $D_A(F)=7 \\Rightarrow 2 + 7 = 9$.',
        'Nachbar B ($c(X,B)=5$) meldet $D_B(F)=3 \\Rightarrow 5 + 3 = 8$.',
        'Minimum ist $8$ über Next Hop **B**.',
      ],
    },
    examTips: [
      'Routing-Metriken: Latenz = **Summe** (kleiner besser), Datenrate = **Minimum** (größer besser), Paketfehlerrate = $1 - \\prod(1-p_i)$ (kleiner besser).',
    ],
    relatedSlugs: ['spanning-tree-protocol', 'ipv4-subnetting-cidr-lpm'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l3_distance_vector', label: 'Distance-Vector-Update üben' },
      { moduleId: 'datkom', taskId: 'datkom_l3_dv_table', label: 'Multi-Round DV-Tabelle üben' },
      { moduleId: 'datkom', taskId: 'datkom_l3_dijkstra_routing', label: 'Link-State (Dijkstra) üben' },
    ],
  },

  // =========================================================================
  // SCHICHT 4: TRANSPORTSCHICHT (OHNE TCP CONGESTION CONTROL!)
  // =========================================================================
  {
    slug: 'tcp-handshake-seq-ack',
    title: 'TCP Verbindungsmanagement, SEQ/ACK & Zustände',
    moduleId: 'datkom',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    summary:
      '**TCP** bietet einen verbindungsorientierten, zuverlässigen **Bytestrom** zwischen Anwendungen. Der Aufbau erfolgt über den **Three-Way-Handshake** (`SYN`, `SYN+ACK`, `ACK`), der Abbau über 4 Nachrichten (`FIN`/`ACK` pro Richtung).',
    tags: ['TCP', 'Three-Way-Handshake', 'SEQ', 'ACK', 'SYN', 'FIN', 'TIME_WAIT', 'Sockets'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 4 (Transport)' },
      { label: 'Basisheader', value: '20 Byte (TCP) vs. 8 Byte (UDP)' },
      { label: 'Identifikation', value: '4-Tupel (Src/Dst IP & Port)' },
      { label: 'SEQ-Verbrauch', value: 'SYN = 1, FIN = 1, reines ACK = 0' },
    ],
    sections: [
      {
        heading: 'Three-Way-Handshake & Sequenznummern',
        body: [
          '1. Client $\\to$ Server: `SYN`, $\\text{SEQ}=x$.',
          '2. Server $\\to$ Client: `SYN+ACK`, $\\text{SEQ}=y,\\; \\text{ACK}=x+1$.',
          '3. Client $\\to$ Server: `ACK`, $\\text{SEQ}=x+1,\\; \\text{ACK}=y+1$.',
          'Sendet der Client danach $L$ Byte Nutzdaten mit $\\text{SEQ} = x+1$, bestätigt der Server kumulativ das nächste erwartete Byte mit $\\text{ACK} = x + 1 + L$.',
        ],
        diagram: 'tcp_handshake',
        diagramCaption: 'TCP Three-Way-Handshake und anschließender Datenaustausch mit kumulativer Quittierung.',
      },
      {
        heading: 'TCP vs. UDP im Vergleich',
        body: [
          'Auf Schicht 4 stehen im Internet vor allem **TCP** (zuverlässiger Bytestrom) und **UDP** (leichtgewichtige Datagramme, Basis z.B. für DNS, VoIP und QUIC/HTTP/3) zur Verfügung.',
        ],
        table: {
          headers: ['Eigenschaft', 'TCP', 'UDP'],
          rows: [
            ['Verbindung', 'Verbindungsorientiert (3-Way-Handshake)', 'Verbindungslos'],
            ['Zuverlässigkeit', 'Garantiert (SEQ, ACK, Retransmit)', 'Best-Effort (unzuverlässig)'],
            ['Datenmodell', 'Bytestrom (keine Nachrichtengrenzen)', 'Einzelne Datagramme'],
            ['Headergröße', '20 Byte (+ Optionen)', '8 Byte fix'],
            ['Flusskontrolle', 'Sliding Window (`rwnd`)', 'Keine'],
          ],
        },
      },
      {
        heading: 'Verbindungsabbau & TIME_WAIT',
        body: [
          'Da TCP vollduplex ist, schließt jede Seite ihre Senderichtung einzeln per `FIN` (**Half-Close**). Der aktive Schließer verbleibt nach dem letzten `ACK` für $2\\cdot\\text{MSL}$ in **`TIME_WAIT`**, um ein verlorenes `ACK` zu wiederholen und alte Segmente abklingen zu lassen.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: SEQ & ACK nach Handshake',
      steps: [
        'Client startet mit $\\text{ISN}_C = 1000$. Nach dem `SYN` (verbraucht 1 SEQ) beginnt das 1. Datensegment bei $\\text{SEQ} = 1001$.',
        'Das Segment trägt $250\\,\\text{Byte}$ Nutzdaten (Bytes $1001$ bis $1250$).',
        'Der Server bestätigt mit $\\text{ACK} = 1001 + 250 = 1251$.',
      ],
    },
    examTips: [
      'Typische Klausurfalle: Ein **reines `ACK`** verbraucht **keine** Sequenznummer — `SYN` und `FIN` dagegen verbrauchen jeweils **1**!',
    ],
    relatedSlugs: ['tcp-flusskontrolle-sliding-window', 'internet-pruefsumme'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l4_tcp_seq_ack', label: 'TCP SEQ & ACK üben' },
    ],
  },
  {
    slug: 'tcp-flusskontrolle-sliding-window',
    title: 'TCP Flusskontrolle (Sliding Window & Silly Window Syndrome)',
    moduleId: 'datkom',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    summary:
      'Die **TCP-Flusskontrolle** verhindert, dass ein schneller Sender den Empfangspuffer eines langsamen Empfängers überläuft. Der Empfänger meldet dazu in jedem Segment seinen freien Pufferplatz als **Advertised Window (`rwnd`)**.',
    tags: ['Flusskontrolle', 'Sliding Window', 'rwnd', 'RcvBuffer', 'Silly Window Syndrome', 'Nagle', 'Clark'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 4 (Transport)' },
      { label: 'Empfänger', value: '$\\text{rwnd} = \\text{RcvBuffer} - (\\text{LastByteRcvd} - \\text{LastByteRead})$' },
      { label: 'Sender', value: '$\\text{LastByteSent} - \\text{LastByteAcked} \\le \\text{rwnd}$' },
      { label: 'SWS-Schutz', value: 'Clark (Empfänger) & Nagle (Sender)' },
    ],
    sections: [
      {
        heading: 'Pufferverwaltung & Advertised Window',
        body: [
          'Beim Empfänger gilt: $\\text{rwnd} = \\text{RcvBuffer} - (\\text{LastByteRcvd} - \\text{LastByteRead})$.',
          'Der Sender darf höchstens so viele unbestätigte Bytes unterwegs haben wie `rwnd` erlaubt ($\\text{LastByteSent} - \\text{LastByteAcked} \\le \\text{rwnd}$). Meldet der Empfänger `rwnd = 0`, sendet der Sender periodisch 1-Byte-**Window-Probes**, um Deadlocks zu verhindern.',
        ],
        diagram: 'tcp_sliding_window',
        diagramCaption: 'Pufferzeiger auf Empfängerseite (Transportschicht Skript S. 39): Der noch freie Platz entspricht exakt rwnd.',
      },
      {
        heading: 'Silly Window Syndrome (SWS)',
        body: [
          'Liest die Empfänger-Anwendung sehr langsam (byteweise) und meldet sofort winzige Fenster (`rwnd = 1`), entstehen extrem ineffiziente Mini-Segmente. **Clark** (Empfänger) wartet mit einem neuen Fenster bis mind. 1 MSS oder der halbe Puffer frei ist; **Nagle** (Sender) bündelt kleine Schreibvorgänge.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: Advertised Window berechnen',
      steps: [
        'Gegeben: $\\text{RcvBuffer} = 8192\\,\\text{B}$, $\\text{LastByteRead} = 2000$, $\\text{LastByteRcvd} = 5200$.',
        'Aktuell belegter Puffer: $5200 - 2000 = 3200\\,\\text{B}$.',
        'Gemeldetes Fenster: $\\text{rwnd} = 8192 - 3200 = 4992\\,\\text{B}$.',
      ],
    },
    examTips: [
      'Da das Window-Feld im TCP-Header nur 16 Bit breit ist (max. $65\\,535\\,\\text{B}$), wird bei schnellen Netzen im `SYN` die **Window Scale Option** ausgehandelt.',
    ],
    relatedSlugs: ['tcp-handshake-seq-ack', 'arq-stop-and-wait-sliding-window'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l4_tcp_flow_control', label: 'TCP Flusskontrolle üben' },
    ],
  },
  {
    slug: 'internet-pruefsumme',
    title: 'Internet-Prüfsumme (16-Bit Einerkomplement, UDP/TCP)',
    moduleId: 'datkom',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    summary:
      'UDP und TCP sichern ihre Segmente mit der **16-Bit-Internet-Prüfsumme**: Alle 16-Bit-Worte von **Pseudo-Header, Transport-Header und Nutzdaten** werden im Einerkomplement (mit End-Around-Carry) addiert und anschließend bitweise invertiert.',
    tags: ['Prüfsumme', 'Checksum', 'Einerkomplement', 'Pseudo-Header', 'UDP', 'TCP'],
    infobox: [
      { label: 'Schicht', value: 'Schicht 4 (UDP / TCP)' },
      { label: 'Breite', value: '16 Bit (4 Hex-Stellen)' },
      { label: 'Besonderheit', value: 'End-Around-Carry + Bit-Invertierung' },
    ],
    sections: [
      {
        heading: 'Berechnung & Pseudo-Header',
        body: [
          '1. Addiere alle 16-Bit-Worte. Entsteht ein Übertrag ins 17. Bit, wird dieser sofort wieder auf das niederwertigste Bit addiert (**End-Around-Carry**).',
          '2. Invertiere alle 16 Bits des Endergebnisses (entspricht `0xFFFF - Summe`).',
          'Der **Pseudo-Header** bezieht Quell- und Ziel-IP aus Schicht 3 mit ein, sodass auch fehlgeleitete Pakete erkannt werden.',
        ],
      },
    ],
    example: {
      title: 'Rechenbeispiel: Drei 16-Bit-Worte',
      steps: [
        '$W_1 = \\texttt{0x9000}$, $W_2 = \\texttt{0x8001}$, $W_3 = \\texttt{0x1234}$.',
        '$W_1 + W_2 = \\texttt{0x11001} \\xrightarrow{\\text{Übertrag } +1} \\texttt{0x1002}$.',
        '$\\texttt{0x1002} + \\texttt{0x1234} = \\texttt{0x2236}$ (kein Übertrag).',
        'Bitweise invertieren (`0xFFFF - 0x2236`): $\\text{Checksum} = \\texttt{0xDDC9}$.',
      ],
    },
    examTips: [
      'Bei der Prüfung addiert der Empfänger alle Worte **inkl. empfangener Prüfsumme**: Ist das Ergebnis `0xFFFF` (lauter Einsen), wurde kein Fehler erkannt.',
    ],
    relatedSlugs: ['tcp-handshake-seq-ack', 'crc-pruefsumme'],
    practiceTasks: [
      { moduleId: 'datkom', taskId: 'datkom_l4_checksum', label: 'Internet-Prüfsumme üben' },
    ],
  },
];

export function getWikiArticleBySlug(slug: string | null | undefined): WikiArticle {
  if (slug) {
    const found = DATKOM_WIKI_ARTICLES.find((a) => a.slug === slug);
    if (found) return found;
  }
  return DATKOM_WIKI_ARTICLES[0];
}
