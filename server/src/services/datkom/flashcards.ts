import { TaskData } from '../math/types';

export type DatkomLayerId = 'all' | 'intro' | 'l1' | 'l2' | 'l3' | 'l4';

export interface DatkomFlashcard {
  id: string;
  layer: Exclude<DatkomLayerId, 'all'>;
  layerLabel: string;
  topic: string;
  question: string;
  answer: string;
}

export const DATKOM_LAYERS: { id: DatkomLayerId; label: string; shortLabel: string }[] = [
  { id: 'all', label: 'Alle Schichten', shortLabel: 'Alle' },
  { id: 'intro', label: 'Einführung & Grundlagen', shortLabel: 'Einführung' },
  { id: 'l1', label: 'Schicht 1: Bitübertragung', shortLabel: 'Schicht 1' },
  { id: 'l2', label: 'Schicht 2: Sicherung', shortLabel: 'Schicht 2' },
  { id: 'l3', label: 'Schicht 3: Vermittlung', shortLabel: 'Schicht 3' },
  { id: 'l4', label: 'Schicht 4: Transport (ohne Staukontrolle)', shortLabel: 'Schicht 4' },
];

export const DATKOM_FLASHCARDS: DatkomFlashcard[] = [
  // =========================================================================
  // Einführung & Grundlagen (Übung 1 / Tutorium 1 / Einführungsskript)
  // =========================================================================
  {
    id: 'intro-1',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Dienst vs. Protokoll',
    question: 'Was ist der Unterschied zwischen einem **Dienst** und einem **Protokoll** im Schichtenmodell?',
    answer:
      'Ein **Dienst** beschreibt *vertikal*, **was** eine Schicht $N$ der darüberliegenden Schicht $N+1$ an einem Dienstzugangspunkt (SAP) anbietet (Schnittstelle). Ein **Protokoll** beschreibt *horizontal*, **wie** zwei gleichrangige Instanzen (Peers) derselben Schicht $N$ Nachrichten austauschen, um diesen Dienst zu erbringen.',
  },
  {
    id: 'intro-2',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Dienstprimitive',
    question: 'Welche vier Standard-Dienstprimitive gibt es im OSI-Schichtenmodell und in welcher Richtung verlaufen sie?',
    answer:
      '1. **Request** (Dienstnutzer $\\to$ Diensterbringer: Dienst anfordern), 2. **Indication** (Diensterbringer $\\to$ entfernter Dienstnutzer: Ereignis anzeigen), 3. **Response** (entfernter Dienstnutzer $\\to$ Diensterbringer: Antwort), 4. **Confirm** (Diensterbringer $\\to$ anfordernder Dienstnutzer: Bestätigung).',
  },
  {
    id: 'intro-3',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Diensteigenschaften',
    question: 'Grenze **verbindungsorientiert / verbindungslos**, **bestätigt / unbestätigt** und **zuverlässig / unzuverlässig** voneinander ab.',
    answer:
      '**Verbindungsorientiert** besitzt explizite Phasen (Aufbau, Datenaustausch, Abbau) und Zustand; **verbindungslos** sendet einzelne Pakete unabhängig. **Bestätigt** meldet dem Sender den Empfang zurück (Confirm). **Zuverlässig** garantiert fehlerfreie, vollständige und reihenfolgetreue Zustellung (z.B. durch Wiederholung bei Verlust).',
  },
  {
    id: 'intro-4',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Kapselung (SDU/PDU/PCI)',
    question: 'Wie hängen **SDU**, **PCI** und **PDU** bei der Kapselung im Schichtenmodell zusammen?',
    answer:
      'Schicht $N$ erhält von Schicht $N+1$ eine **SDU** (Service Data Unit), fügt eigene Kontrollinformationen (**PCI**, Protocol Control Information = Header/Trailer) hinzu und bildet daraus ihre **PDU** (Protocol Data Unit): $\\text{PDU}_N = \\text{PCI}_N + \\text{SDU}_N$. Diese wird für Schicht $N-1$ zur $\\text{SDU}_{N-1}$.',
  },
  {
    id: 'intro-5',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'OSI vs. TCP/IP',
    question: 'Nenne die 7 Schichten des OSI-Referenzmodells von unten nach oben und ordne das 5-Schichten-Internetmodell (Vorlesung) zu.',
    answer:
      'OSI: 1. Bitübertragung (Physical), 2. Sicherung (Data Link), 3. Vermittlung (Network), 4. Transport, 5. Sitzung (Session), 6. Darstellung (Presentation), 7. Anwendung (Application). Im Internetmodell entfallen Schicht 5 und 6 bzw. gehen in der Anwendungsschicht auf.',
  },
  {
    id: 'intro-6',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Alternating-Bit-Protokoll',
    question: 'Warum benötigt das Alternating-Bit-Protokoll (Stop-and-Wait) eine 1-Bit-Sequenznummer (0/1)?',
    answer:
      'Um **Duplikate** von neuen Rahmen unterscheiden zu können: Geht ein ACK verloren, sendet der Sender denselben Rahmen erneut. Anhand des unveränderten Sequenzbits erkennt der Empfänger das Duplikat, verwirft es und sendet das ACK erneut.',
  },
  {
    id: 'intro-7',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Unbestätigt vs. Unzuverlässig',
    question: 'Kann ein Dienst gleichzeitig **verbindungsorientiert** und **unzuverlässig** sein? Nenne ein Beispiel.',
    answer:
      'Ja! Beispiel: **Live-Video-/Audio-Streaming** oder VoIP über eine aufgebaute Sitzung (z.B. RTP/SIP oder ATM): Es gibt einen Verbindungsaufbau/-abbau, aber verlorene Pakete werden wegen der Echtzeitanforderung nicht erneut übertragen.',
  },
  {
    id: 'intro-8',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Netzausdehnung (PAN/LAN/MAN/WAN)',
    question: 'Wie werden Netze nach ihrer räumlichen Ausdehnung klassifiziert (inkl. Satellitenorbits LEO, MEO, GEO)?',
    answer:
      '**BAN/PAN** (cm–m, z.B. Bluetooth), **LAN** (Gebäude/Campus, z.B. Ethernet/WLAN), **MAN** (Stadt/RWTH-Netz), **WAN** (länder-/kontinentübergreifend, z.B. X-WIN, GÉANT, Unterseekabel). Bei Satelliten: **LEO** (~340–2000 km, sehr geringe Latenz, z.B. Starlink), **MEO** (~2000–35786 km, z.B. GPS), **GEO** (~35786 km, geostationär, hohe Latenz ~240 ms RTT).',
  },
  {
    id: 'intro-9',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Scheinbare vs. tatsächliche Kommunikation',
    question: 'Was meint man im Schichtenmodell mit **scheinbarer (horizontaler)** vs. **tatsächlicher (vertikaler)** Kommunikation?',
    answer:
      '**Scheinbar (horizontal)**: Zwei Peer-Instanzen auf Schicht $N$ tauschen logisch PDUs gemäß ihrem Schicht-$N$-Protokoll aus. **Tatsächlich (vertikal)**: Jede Schicht reicht ihre PDU nach unten über den Dienstzugangspunkt (SAP) an Schicht $N-1$ weiter, bis die Bits physisch auf Schicht 1 übertragen und beim Empfänger wieder nach oben entkapselt werden.',
  },
  {
    id: 'intro-10',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Verbindungsabbau vs. Verbindungsabbruch',
    question: 'Was ist der Unterschied zwischen einem geregelten **Verbindungsabbau (Release)** und einem **Verbindungsabbruch (Abort)**?',
    answer:
      'Beim geregelten **Verbindungsabbau** stimmen beide Seiten das Ende ab, sodass noch unterwegs befindliche Daten geordnet zugestellt werden können (kein Datenverlust). Beim **Verbindungsabbruch** (z.B. Fehler oder TCP `RST`) wird die Verbindung sofort einseitig beendet — noch im Netz befindliche Daten gehen verloren.',
  },
  {
    id: 'intro-11',
    layer: 'intro',
    layerLabel: 'Einführung',
    topic: 'Dienstzugangspunkt (SAP)',
    question: 'Welche Rolle spielt ein **Dienstzugangspunkt (SAP — Service Access Point)** im Schichtenmodell?',
    answer:
      'Ein SAP ist eine eindeutig adressierbare Schnittstelle zwischen Schicht $N$ (Diensterbringer) und Schicht $N+1$ (Dienstnutzer), über die Dienstprimitive und SDUs ausgetauscht werden (im Internet z.B. **Portnummern** als SAP der Transportschicht oder das **Protocol-Feld** im IP-Header).',
  },

  // =========================================================================
  // Schicht 1: Bitübertragungsschicht (Übung 2 / Tutorium 2 / Skript)
  // =========================================================================
  {
    id: 'l1-1',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Signalklassen',
    question: 'Welche vier Signalklassen entstehen durch die Kombination von Wert- und Zeitverlauf (kontinuierlich vs. diskret)?',
    answer:
      '1. **Analoges Signal**: wertkontinuierlich, zeitkontinuierlich (z.B. akustische Schallwelle). 2. **Zeitdiskretes Signal**: wertkontinuierlich, zeitdiskret (nach Abtastung). 3. **Wertdiskretes Signal**: wertdiskret, zeitkontinuierlich (nach Quantisierung). 4. **Digitales Signal**: wertdiskret, zeitdiskret (z.B. Bitstrom im Rechner).',
  },
  {
    id: 'l1-2',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Leitungscodes & Effizienz',
    question: 'Warum setzt man in der Praxis oft ineffiziente Leitungscodes (wie Manchester / Bi-Phase mit 50\\% Effizienz oder 4B/5B mit 80\\%) statt NRZ ein?',
    answer:
      '1. **Taktrückgewinnung (Synchronisation)**: Häufige Pegelwechsel verhindern, dass Sender- und Empfängertakt bei langen 0- oder 1-Folgen auseinanderlaufen. 2. **Gleichstromfreiheit (DC-Freiheit)**: Keine dauerhafte Gleichspannung auf dem Medium. 3. **Fehlererkennung**: Ungültige Übergänge/Codewörter machen Übertragungsfehler sichtbar.',
  },
  {
    id: 'l1-3',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Bi-Phase-L, DBi-Phase-M & NRZ-M/S',
    question: 'Wie unterscheiden sich **Bi-Phase-L (Manchester)**, **DBi-Phase-M (Diff. Manchester)**, **Bi-Phase-S** und **NRZ-M** in ihren Codierregeln?',
    answer:
      '**Bi-Phase-L (Manchester)**: Wechsel in jeder Bitmitte — **1** fällt (`1 -> 0`), **0** steigt (`0 -> 1`). **DBi-Phase-M (Diff. Manchester)**: Wechsel in jeder Bitmitte, bei **0** zusätzlich am Bitanfang. **Bi-Phase-S**: Wechsel an *jedem* Bitanfang, bei **0** zusätzlich in der Bitmitte. **NRZ-M**: Pegelwechsel am Bitanfang bei **1**, keiner bei **0**.',
  },
  {
    id: 'l1-4',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Modulationsarten & QAM',
    question: 'Welche drei Eigenschaften einer Trägerwelle können moduliert werden, und warum verwendet man **QAM** statt reiner Phasenmodulation (PSK) mit sehr vielen Phasen?',
    answer:
      'Modulierbar sind **Amplitude (ASK)**, **Frequenz (FSK)** und **Phase (PSK)**. Bei reiner PSK mit vielen Zuständen liegen die Phasenwinkel sehr dicht beieinander, sodass schon kleine Phasenfehler zu Fehlinterpretationen führen. **QAM** kombiniert Amplitude und Phase und erreicht dadurch größere Abstände zwischen den Konstellationspunkten.',
  },
  {
    id: 'l1-5',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Nyquist vs. Shannon',
    question: 'Worin unterscheiden sich das **Nyquist-Theorem** und das **Shannon-Theorem**, und warum gilt stets $\\min(C_{\\text{Nyquist}}, C_{\\text{Shannon}})$?',
    answer:
      '**Nyquist** ($C = 2 B \\log_2 V$) berücksichtigt die endliche Bandbreite $B$ und die gewählte Stufenzahl $V$ (rauschfrei). **Shannon** ($C = B \\log_2(1 + S/N)$) gibt die absolute physikalische Obergrenze durch Rauschen an (codierungsunabhängig). Ist $C_{\\text{Nyquist}} > C_{\\text{Shannon}}$, kann der Empfänger die feinen Stufen im Rauschen nicht mehr trennen; ist $C_{\\text{Shannon}} > C_{\\text{Nyquist}}$, nutzt die gewählte Codierung den Kanal nicht voll aus.',
  },
  {
    id: 'l1-6',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Schritt- vs. Ausbreitungsgeschwindigkeit',
    question: 'Was ist der Unterschied zwischen **Schrittgeschwindigkeit** (Baudrate) und **Ausbreitungsgeschwindigkeit**?',
    answer:
      'Die **Schrittgeschwindigkeit** (in Baud = Symbole/s) bestimmt, wie schnell Signale aufs Medium gegeben werden (bestimmt die **Sendedauer** $t_S = L/R$). Die **Ausbreitungsgeschwindigkeit** $v$ (in m/s, ca. $2\\cdot 10^8\\,\\text{m/s}$ in Kabeln) bestimmt, wie schnell sich das Signal räumlich fortbewegt (bestimmt die **Latenz** $t_L = d/v$).',
  },
  {
    id: 'l1-7',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Multiplexverfahren',
    question: 'Nenne die vier klassischen Multiplexverfahren der Bitübertragungsschicht.',
    answer:
      '1. **Raummultiplex (SDM)**: getrennte Leitungen/Richtfunk. 2. **Frequenzmultiplex (FDM / WDM)**: verschiedene Frequenzbänder bzw. Wellenlängen. 3. **Zeitmultiplex (TDM)**: feste Zeitschlitze pro Sender. 4. **Codemultiplex (CDM)**: gleichzeitige Übertragung auf gleicher Frequenz mittels orthogonaler Spreizcodes.',
  },
  {
    id: 'l1-8',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'CDM-Probleme (Near-Far)',
    question: 'Welche Probleme treten bei **Code Division Multiplexing (CDM)** durch unterschiedliche Laufzeiten oder Dämpfungen auf?',
    answer:
      '1. **Unterschiedliche Laufzeiten**: Die Chips der Sender kommen nicht synchron an $\\Rightarrow$ die verschobenen Codes sind nicht mehr orthogonal (Interferenz). 2. **Unterschiedliche Dämpfungen (Near-Far-Problem)**: Ein naher Sender übertönt einen fernen Sender; erfordert dynamische Sendeleistungsregelung.',
  },
  {
    id: 'l1-9',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'ISDN 64 kbit/s',
    question: 'Wie entsteht die klassische **ISDN-Datenrate von 64 kbit/s** für digitale Telefonie? Hängt sie vom Medium Twisted Pair ab?',
    answer:
      'Nein, sie hängt vom menschlichen Sprachfrequenzbereich ab: Telefonie überträgt bis ca. $4\\,\\text{kHz}$. Nach dem Abtasttheorem wird mit $2 \\cdot 4\\,\\text{kHz} = 8\\,\\text{kHz}$ abgetastet und jeder Wert mit $8\\,\\text{Bit}$ quantisiert: $8000\\,\\text{Hz} \\cdot 8\\,\\text{Bit} = 64\\,\\text{kbit/s}$.',
  },
  {
    id: 'l1-10',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Fourier-Approximation & Bandbreite',
    question: 'Warum wird ein digitales **Rechtecksignal** auf einem realen Übertragungskanal mit begrenzter Bandbreite $B$ abgerundet bzw. verzerrt?',
    answer:
      'Nach Fourier lässt sich ein ideales Rechtecksignal nur als unendliche Summe von Sinusschwingungen (Grundfrequenz + ungerade Oberwellen $3f, 5f, \\dots$) darstellen. Ein realer Kanal wirkt als Tiefpass und dämpft Frequenzen oberhalb seiner Bandbreite $B$ stark — je weniger Oberwellen durchkommen, desto stärker verrundet das Signal.',
  },
  {
    id: 'l1-11',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: '4B/5B-Kodierung',
    question: 'Wie funktioniert die **4B/5B-Kodierung** (z.B. in FDDI / Fast Ethernet) und welche Vorteile hat sie gegenüber Manchester?',
    answer:
      'Je **4 Datenbits** werden per Tabelle auf eine **5-Bit-Codegruppe** abgebildet und mit **NRZ-M** (Wechsel bei 1) übertragen (Effizienz **80\\%** statt 50\\% bei Manchester). Die 16 Daten-Codegruppen begrenzen die Nullen auf höchstens drei in Folge (mindestens ein Wechsel in vier Schritten); von den übrigen 16 Codegruppen sind **8 Steuerzeichen** (`Q, I, H, J, K, T, R, S`) und **8 ungültig**.',
  },
  {
    id: 'l1-12',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: '4B/3T-Kodierung (ISDN)',
    question: 'Was bewirkt die **4B/3T-Kodierung** im ISDN und wie wird Gleichstromfreiheit erreicht?',
    answer:
      'Je **4 Datenbits** werden als **3 ternäre Symbole** (`+`, `0`, `-`) übertragen (Effizienz **133\\%**, 4 Bit in 3 Schritten). Zur **Gleichstromfreiheit** hängt die Wahl des Codeworts vom Zustand **S1 bis S4** ab — der laufenden Summe der gesendeten Pegel (Start in S1, bleibt stets zwischen 1 und 4).',
  },
  {
    id: 'l1-13',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Physikalische Medien (Glasfaser & Twisted Pair)',
    question: 'Warum werden Kupferadern bei **Twisted Pair** verdrillt, und worin unterscheiden sich **Multimode-** und **Singlemode-Glasfaser**?',
    answer:
      'Durch die **Verdrillung** wirken externe elektromagnetische Störungen gleichmäßig auf beide Adern und heben sich bei Differenzsignalen auf (Schutz vor Übersprechen/EMV). Bei **Glasfaser** (Totalreflexion) hat **Multimode** einen dickeren Kern (~50–62,5 µm, mehrere Lichtwege $\\Rightarrow$ Modendispersion, kürzere Strecken), während **Singlemode** (~9 µm Kern, Laser) nur eine Mode führt und enorme Reichweiten/Datenraten ermöglicht.',
  },
  {
    id: 'l1-14',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Pulse Code Modulation (PCM)',
    question: 'Aus welchen drei Schritten besteht **PCM (Pulse Code Modulation)** zur Digitalisierung analoger Signale, und wo entsteht Informationsverlust?',
    answer:
      '1. **Abtastung** (zeitdiskret, mind. $2 f_{\\max}$ nach Abtasttheorem — bei Einhaltung verlustfrei). 2. **Quantisierung** (wertdiskret auf $2^n$ Stufen — hier entsteht der irreversible **Quantisierungsfehler / Quantisierungsrauschen**). 3. **Codierung** (Abbildung der Stufen auf Bitfolgen).',
  },
  {
    id: 'l1-15',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'DSL / VDSL Kanalstruktur & SNR',
    question: 'Wie nutzt **DSL / VDSL** die Telefonleitung (Twisted Pair), und warum nimmt die erreichbare Bitrate pro Subkanal bei hohen Frequenzen ab?',
    answer:
      'DSL nutzt **Frequenzmultiplex (FDM / DMT)**: Unterhalb $4\\,\\text{kHz}$ liegt POTS (Sprache), darüber werden viele schmale Subkanäle für Up- und Downstream verteilt. Mit steigender Frequenz nehmen **Dämpfung** und **Übersprechen** stark zu, sodass der **SNR** sinkt und hohe Subkanäle weniger Bits pro Symbol (kleinere QAM) tragen können.',
  },
  {
    id: 'l1-16',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'QAM Konstellation & Gray-Codierung',
    question: 'Wie sollten Bit-Symbole in einem **QAM-Konstellationsdiagramm** angeordnet werden, um die Bitfehlerrate bei leichtem Rauschen zu minimieren?',
    answer:
      '1. Punkte möglichst gleichmäßig mit maximalem Mindestabstand verteilen (z.B. versetzte Ringe statt übereinander auf denselben Achsen). 2. **Gray-Codierung** verwenden: Benachbarte Konstellationspunkte unterscheiden sich nur in **genau 1 Bit**, sodass ein Verwechseln benachbarter Symbole nur einen einzelnen Bitfehler verursacht.',
  },
  {
    id: 'l1-17',
    layer: 'l1',
    layerLabel: 'Schicht 1: Bitübertragung',
    topic: 'Basisband- vs. Breitbandübertragung',
    question: 'Worin unterscheiden sich **Basisbandübertragung** und **Breitbandübertragung (Trägerfrequenzverfahren)**?',
    answer:
      'Bei der **Basisbandübertragung** wird das digitale Signal direkt über Leitungscodes ohne Trägerwelle gesendet (nutzt das Frequenzband ab 0 Hz exklusiv, z.B. Ethernet). Bei der **Breitbandübertragung** wird eine hochfrequente Trägerwelle moduliert (ASK/FSK/PSK/QAM), wodurch mehrere Kanäle per Frequenzmultiplex parallel übertragen werden können (z.B. Funk, DSL, Kabel).',
  },

  // =========================================================================
  // Schicht 2: Sicherungsschicht (Übung 3–5 / Tutorium 3–6 / Skript)
  // =========================================================================
  {
    id: 'l2-1',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Codetransparenz & Stuffing',
    question: 'Wie hoch ist der **maximale Overhead** bei Character-Stuffing bzw. Bit-Stuffing (Flag $\\texttt{01111110}$) und wann tritt er auf?',
    answer:
      '**Character-Stuffing**: bis zu **100\\%** Overhead (Verdopplung der Daten), wenn die Payload ausschließlich aus DLE-Zeichen besteht. **Bit-Stuffing**: bis zu **20\\%** Overhead (1 zusätzliches Bit alle 5 Nutzbits), wenn die Payload ausschließlich aus Einsen ($\\texttt{11111...}$) besteht.',
  },
  {
    id: 'l2-2',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Hamming-Abstand',
    question: 'Wie viele Bitfehler lassen sich bei einem Code mit minimalem **Hamming-Abstand $d$** zuverlässig erkennen bzw. korrigieren?',
    answer:
      'Fehlererkennung: bis zu **$d - 1$** Bitfehler. Fehlerkorrektur: bis zu **$\\lfloor (d - 1)/2 \\rfloor$** Bitfehler. (Beispiel: Hamming-Code hat $d = 3 \\Rightarrow$ 2 Fehler erkennen oder 1 Fehler korrigieren.)',
  },
  {
    id: 'l2-3',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'CRC Eigenschaften',
    question: 'Warum wird die **CRC-Prüfsumme** im **Trailer** (am Ende des Rahmens) und nicht im Header übertragen?',
    answer:
      'Weil der Sender die CRC-Prüfsumme „on the fly“ (im Schieberegister) berechnen kann, während er Header und Nutzdaten bereits auf die Leitung sendet, und sie direkt am Ende anhängen kann — ohne den gesamten Rahmen vorab zwischenspeichern zu müssen.',
  },
  {
    id: 'l2-4',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'CRC Fehlererkennung',
    question: 'Wann bleibt ein Übertragungsfehler bei **CRC** mit Generatorpolynom $G(x)$ unerkannt?',
    answer:
      'Genau dann, wenn das Fehlerpolynom $E(x) \\neq 0$ (Bit-XOR zwischen gesendeter und empfangener Folge) ein **Vielfaches des Generatorpolynoms $G(x)$** ist, d.h. $E(x) \\bmod G(x) = 0$. Insbesondere erkennt jedes $G(x)$ vom Grad $r$ alle Bündelfehler bis Länge $r$.',
  },
  {
    id: 'l2-5',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'FEC + CRC Kombination',
    question: 'In welcher Reihenfolge sollten **FEC (Fehlerkorrektur)** und **CRC (Fehlererkennung)** kombiniert werden?',
    answer:
      'Zuerst **CRC über die Payload** berechnen, danach **FEC über Payload + CRC** (Szenario 1). Beim Empfänger korrigiert zuerst FEC eventuelle Einzelfehler, danach prüft CRC, ob die Korrektur erfolgreich war oder (bei zu vielen Fehlern) falsch korrigiert wurde.',
  },
  {
    id: 'l2-6',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Go-Back-N vs. Selective Repeat',
    question: 'Vergleiche **Go-Back-N** und **Selective Repeat** hinsichtlich Empfängerpuffer, Übertragungswiederholung und maximaler Fenstergröße bei $k$-Bit-Sequenznummern.',
    answer:
      '**Go-Back-N**: Empfänger puffert keine Out-of-Order-Rahmen (Puffergröße 1); bei Verlust werden der verlorene und alle folgenden Rahmen erneut gesendet; max. Sendefenster $W_S \\le 2^k - 1$. **Selective Repeat**: Empfänger puffert Out-of-Order-Rahmen und quittiert einzeln; nur der verlorene Rahmen wird wiederholt; max. Fenstergröße $W_S = W_E \\le 2^{k-1}$.',
  },
  {
    id: 'l2-7',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'ALOHA vs. Slotted ALOHA',
    question: 'Wie hoch ist der maximal erreichbare Durchsatz von **Pure ALOHA** und **Slotted ALOHA**, und worauf beruht der Faktor 2?',
    answer:
      'Pure ALOHA: $S_{\\max} = \\frac{1}{2e} \\approx 18{,}4\\,\\%$ (bei $G = 0{,}5$). Slotted ALOHA: $S_{\\max} = \\frac{1}{e} \\approx 36{,}8\\,\\%$ (bei $G = 1$). Durch die Zeitslots halbiert sich das Verwundbarkeitsfenster von $2T$ auf $T$.',
  },
  {
    id: 'l2-8',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'CSMA/CD & Fast-/Gigabit-Ethernet',
    question: 'Warum erfordert **CSMA/CD** eine minimale Rahmenlänge, und welche Konsequenzen ergaben sich daraus für **Fast-Ethernet (100 Mbit/s)** und **Gigabit-Ethernet (1 Gbit/s)**?',
    answer:
      'Ein Sender muss während des Sendens noch Kollisionen vom entferntesten Ende erkennen ($t_S \\ge 2 t_p \\Rightarrow L_{\\min} = 2 d R / v$). Bei **Fast-Ethernet** (10× schneller, $L_{\\min} = 64\\,\\text{B}$ fix) musste die maximale Kabellänge um Faktor 10 reduziert werden (~200 m). Bei **Gigabit-Ethernet** wären ~20 m unpraktikabel $\\Rightarrow$ **Carrier Extension / Frame Bursting** bzw. heute fast ausschließlich **Vollduplex-Switching** (kein CSMA/CD mehr nötig).',
  },
  {
    id: 'l2-9',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Token-Ring Early Token Release',
    question: 'Welches Problem tritt in großen **Token-Ringen** auf, wenn das Token erst nach Rückkehr des eigenen Rahmens freigegeben wird, und wie löst man es?',
    answer:
      'Ist die Ring-Umlaufzeit viel größer als die Rahmensendedauer ($t_{\\text{Umlauf}} \\gg t_S$), wartet der Sender lange ungenutzt $\\Rightarrow$ sehr geringe Kanalauslastung. Lösung: **Early Token Release** — der Sender gibt das neue Token unmittelbar nach Beendigung des eigenen Rahmens frei.',
  },
  {
    id: 'l2-10',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Hub vs. Switch vs. VLAN',
    question: 'Wie unterscheiden sich **Hub**, **Switch** und **VLAN** bezüglich Kollisions- und Broadcast-Domänen?',
    answer:
      '**Hub** (Schicht 1): alle Ports in *einer* Kollisions- und *einer* Broadcast-Domäne. **Switch** (Schicht 2): jeder Port ist eine eigene **Kollisionsdomäne**, aber alle Ports teilen sich noch *eine* Broadcast-Domäne. **VLAN** (IEEE 802.1Q): trennt auch die **Broadcast-Domänen** logisch auf demselben Switch.',
  },
  {
    id: 'l2-11',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Spanning Tree Protocol (STP)',
    question: 'Wozu dient das **Spanning Tree Protocol (STP)**, wie wird die Root Bridge gewählt, und welche drei Portrollen gibt es?',
    answer:
      'STP verhindert **Broadcast-Stürme und Weiterleitungsschleifen** in redundanten Layer-2-Netzen, indem es einen schleifenfreien Spannbaum bildet. Die **Root Bridge** ist der Switch mit der kleinsten Bridge-ID (Priorität + MAC-Adresse). Portrollen: **RP** (Root Port: bester Weg zur Root), **DP** (Designated Port: sendet ins Segment), **BL** (Blocking: blockiert zur Schleifenvermeidung).',
  },
  {
    id: 'l2-12',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Ethernet-Rahmenformat (IEEE 802.3)',
    question: 'Wie ist ein klassischer **Ethernet-Rahmen** aufgebaut und wie groß ist seine minimale bzw. maximale Länge?',
    answer:
      'Präambel (7 B) + SFD (1 B) [Schicht 1] | Ziel-MAC (6 B) + Quell-MAC (6 B) + EtherType/Length (2 B) + Nutzdaten (**46–1500 B**) + FCS/CRC-32 (4 B). Rahmenlänge ohne Präambel/SFD: **min. 64 Byte** (wegen CSMA/CD), **max. 1518 Byte** (mit 4-Byte 802.1Q-VLAN-Tag: 1522 Byte).',
  },
  {
    id: 'l2-13',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'CSMA/CD: Jam-Signal & Exponential Backoff',
    question: 'Wozu dient bei **CSMA/CD** das **Jam-Signal**, und wie funktioniert **Binary Exponential Backoff** nach der $n$-ten Kollision?',
    answer:
      'Das **Jam-Signal** (32–48 Bit) verstärkt eine erkannte Kollision, sodass alle anderen Stationen sie sicher bemerken. Beim **Binary Exponential Backoff** wählt die Station nach der $n$-ten Kollision zufällig $k \\in \\{0, 1, \\dots, 2^{\\min(n, 10)} - 1\\}$ Slotzeiten Wartezeit; nach **16** fehlgeschlagenen Versuchen wird die Übertragung abgebrochen.',
  },
  {
    id: 'l2-14',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'CSMA-Persistenzvarianten',
    question: 'Worin unterscheiden sich **1-persistent**, **non-persistent** und **p-persistent CSMA**?',
    answer:
      '**1-persistent**: Hört dauernd ab und sendet sofort mit Wahrscheinlichkeit $1$, sobald das Medium frei wird (hohe Kollisionsgefahr bei mehreren Wartenden). **Non-persistent**: Ist das Medium belegt, wartet die Station eine zufällige Zeit, bevor sie erneut abhört. **p-persistent** (geslottet): Sendet bei freiem Slot mit Wahrscheinlichkeit $p$ und wartet mit $1-p$ auf den nächsten Slot.',
  },
  {
    id: 'l2-15',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Token-Ring: Monitor-Station & Topologie',
    question: 'Welche Aufgaben hat die **Monitor-Station** im **Token-Ring (IEEE 802.5)**, und wie unterscheidet sich dort logische von physischer Topologie?',
    answer:
      'Logisch ein Ring, physisch meist ein **Stern** über eine MAU (damit ein Kabelbruch nicht den ganzen Ring lahmlegt). Die **Monitor-Station** erkennt (1) **verlorene Tokens** per Timeout und erzeugt ein neues, sowie (2) **endlos kreisende Rahmen** (wenn der Sender ausfällt) über das **Monitor-Bit** (1. Vorbeilauf: auf 1 setzen; 2. Vorbeilauf mit Bit=1: Rahmen vom Ring entfernen).',
  },
  {
    id: 'l2-16',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'Switch: Backward Learning & Weiterleitungsmodi',
    question: 'Wie lernt ein **Layer-2-Switch** seine Weiterleitungstabelle (**Backward Learning**), und wie unterscheiden sich **Store-and-Forward** und **Cut-Through**?',
    answer:
      '**Backward Learning**: Aus der *Quell-MAC* jedes eingehenden Rahmens lernt der Switch den zugehörigen Port (mit Aging-Timer); ist die *Ziel-MAC* unbekannt, flutet er auf allen anderen Ports (**Flooding**). **Store-and-Forward** prüft erst die vollständige FCS/CRC (keine defekten Rahmen, höhere Latenz); **Cut-Through** leitet schon nach Lesen der Ziel-MAC weiter (minimale Latenz, leitet aber ggf. kaputte Rahmen weiter).',
  },
  {
    id: 'l2-17',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'VLAN (IEEE 802.1Q): Access vs. Trunk',
    question: 'Wie unterscheiden sich **Access-Ports** und **Trunk-Ports** bei **VLANs (IEEE 802.1Q)**?',
    answer:
      '**Access-Ports** verbinden Endgeräte mit genau einem VLAN; Rahmen sind dort **untagged** (Switch fügt Tag beim Eingang hinzu und entfernt es beim Ausgang). **Trunk-Ports** verbinden Switches (oder Router) und transportieren mehrere VLANs gleichzeitig über den **4-Byte 802.1Q-Header** (12-Bit VLAN-ID).',
  },
  {
    id: 'l2-18',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'HDLC Rahmenarten & Piggybacking',
    question: 'Welche drei Rahmenarten kennt **HDLC**, und was bedeutet **Piggybacking**?',
    answer:
      '1. **I-Frames** (Information: Nutzdaten + $N(S)$ + $N(R)$), 2. **S-Frames** (Supervisory: Fluss-/Fehlerkontrolle wie RR, RNR, REJ, SREJ ohne Nutzdaten), 3. **U-Frames** (Unnumbered: Verbindungsmanagement). **Piggybacking** hängt Quittungen $N(R)$ direkt an ausgehende Datenrahmen der Gegenrichtung an, um separate ACK-Rahmen einzusparen.',
  },
  {
    id: 'l2-19',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'PPP & DSLAM',
    question: 'Wozu dient **PPP (Point-to-Point Protocol)** im DSL-Zugangsnetz?',
    answer:
      'PPP stellt auf Punkt-zu-Punkt-Verbindungen (z.B. PPPoE zwischen Router und ISP-BRAS über den DSLAM) Rahmenerkennung (Flag `0x7E` + Byte-Stuffing), Authentifizierung (PAP/CHAP) und Aushandlung von Schicht-3-Parametern (IP-Adresse per IPCP/NCP) bereit.',
  },
  {
    id: 'l2-20',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'WLAN (CSMA/CA): Hidden & Exposed Terminal',
    question: 'Warum funktioniert **CSMA/CD** im Funk (WLAN) nicht, und was sind das **Hidden-** und **Exposed-Terminal-Problem**?',
    answer:
      'Im Funk übertönt das eigene Sendesignal fremde Signale am eigenen Empfänger (kein gleichzeitiges Senden & Kollisionserkennen). **Hidden Terminal**: A und C hören einander nicht, senden beide an B $\\Rightarrow$ Kollision bei B (Abhilfe: **RTS/CTS + NAV**). **Exposed Terminal**: B sendet an A; C hört B und wartet unnötig, obwohl C störungsfrei an D senden könnte.',
  },
  {
    id: 'l2-21',
    layer: 'l2',
    layerLabel: 'Schicht 2: Sicherung',
    topic: 'STP Root-Bridge-Wahl & gezielte Steuerung',
    question: 'Wie stellt ein Administrator sicher, dass ein bestimmter Switch (z.B. mit Internet-Uplink) **Root Bridge** im STP wird, und warum ist das sinnvoll?',
    answer:
      'Man konfiguriert bei diesem Switch eine **niedrigere Bridge-Priorität** (Standard 32768, z.B. auf 4096 oder 0 setzen), sodass seine Bridge-ID (Priorität + MAC) garantiert am kleinsten ist. Sinnvoll, weil der gesamte Verkehr zum Internet sonst Umwege über einen ungünstigen Switch nehmen müsste.',
  },

  // =========================================================================
  // Schicht 3: Vermittlungsschicht (Übung 7–8 / Tutorium 6–8 / Skript)
  // =========================================================================
  {
    id: 'l3-1',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Leitungs- vs. Paketvermittlung',
    question: 'Vergleiche **Leitungsvermittlung** und **Paketvermittlung** (Ressourcenreservierung, statistisches Multiplexing, Ausfallsicherheit).',
    answer:
      '**Leitungsvermittlung**: feste Ressourcenreservierung vorab, garantierte Bandbreite/Latenz, aber ungenutzte Kapazität bei Pausen; Ausfall eines Knotens bricht Verbindung ab. **Paketvermittlung**: kein Verbindungsaufbau, **statistisches Multiplexing** (hohe Auslastung), Pakete können um Ausfälle herumgeroutet werden, aber variable Verzögerung (Jitter) und möglicher Stau/Verlust.',
  },
  {
    id: 'l3-2',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'ATM Zellgröße',
    question: 'Wie groß ist eine **ATM-Zelle** und warum hat man genau diese (kleine, feste) Größe gewählt?',
    answer:
      'Eine ATM-Zelle ist exakt **53 Byte** groß (5 Byte Header + 48 Byte Payload). Kleine, feste Zellen ermöglichen sehr schnelle Hardware-Vermittlung und niedrige Paketierungs-/Warteverzögerung für Echtzeit-Sprache (Kompromiss zwischen 32 B Europa und 64 B USA).',
  },
  {
    id: 'l3-3',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'CIDR & Longest-Prefix-Match',
    question: 'Warum wurde **CIDR (Classless Inter-Domain Routing)** eingeführt, und wie funktioniert **Longest-Prefix-Match (LPM)**?',
    answer:
      'CIDR ersetzt die starren Netzklassen (A/B/C) durch beliebige Präfixlängen $/n$, spart IPv4-Adressen und ermöglicht **Routenaggregation** (kleinere Routing-Tabellen). Bei **LPM** wählt der Router unter allen passenden Tabelleneinträgen stets den mit der **längsten Präfixlänge** (spezifischste Route).',
  },
  {
    id: 'l3-4',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'NAT & Portweiterleitung',
    question: 'Wie funktioniert **NAPT (Network Address and Port Translation)**, und was ist nötig, um einen internen Server hinter NAT von außen erreichbar zu machen?',
    answer:
      'Der NAT-Router ersetzt lokale Quell-IP und Quell-Port ausgehender Pakete durch seine globale IP und einen eindeutigen globalen Port und merkt sich die Zuordnung in der **NAT-Tabelle** für Rückpakete. Für dauerhaften Zugriff von außen (z.B. Webserver/NAS) muss eine statische **Portweiterleitung (Port Forwarding)** am NAT-Router konfiguriert werden.',
  },
  {
    id: 'l3-5',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'ARP (Address Resolution Protocol)',
    question: 'Wozu dient **ARP**, wie läuft eine ARP-Anfrage ab, und wie werden Ziel-IP und Ziel-MAC beim Routing über Router behandelt?',
    answer:
      'ARP löst eine **IPv4-Adresse** im *lokalen* Subnetz in die zugehörige **MAC-Adresse** auf: Der Sender schickt einen **ARP-Request als Layer-2-Broadcast**; das Ziel antwortet mit einem **ARP-Reply per Unicast**. Beim Weiterleiten über Router bleiben Quell-/Ziel-IP Ende-zu-Ende gleich, während Quell-/Ziel-MAC an jedem Hop (Link) neu gesetzt werden.',
  },
  {
    id: 'l3-6',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Traceroute & ICMP',
    question: 'Wie ermittelt **traceroute** den Pfad (alle Router) zu einem Zielrechner?',
    answer:
      'Der Sender schickt Pakete an das Ziel mit schrittweise steigender **TTL** ($1, 2, 3, \\dots$). Jeder Router dekrementiert die TTL; erreicht sie $0$, verwirft der Router das Paket und sendet eine **ICMP Time Exceeded**-Nachricht (mit seiner eigenen IP als Absender) zurück. Erreicht das Paket das Ziel (z.B. hoher UDP-Port), antwortet dieses mit **ICMP Port Unreachable** (oder Echo Reply).',
  },
  {
    id: 'l3-7',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'IPv4 vs. IPv6 Header & Fragmentierung',
    question: 'Was ändert sich in **IPv6** bei **Fragmentierung**, **Header-Prüfsumme** und **Broadcast** im Vergleich zu IPv4?',
    answer:
      '1. **Fragmentierung**: Router fragmentieren in IPv6 **nicht mehr** — stattdessen nutzt der Sender **Path MTU Discovery (PMTUD)** mithilfe von ICMPv6 „Packet Too Big“. 2. **Header-Prüfsumme**: entfällt komplett (spart Rechenzeit an jedem Router nach TTL/Hop-Limit-Änderung; Fehlerprüfung erfolgt auf Schicht 2 und 4). 3. **Broadcast**: abgeschafft, ersetzt durch **Multicast** (z.B. NDP statt ARP).',
  },
  {
    id: 'l3-8',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Path MTU Discovery & Firewalls',
    question: 'Welches Problem entsteht bei **Path MTU Discovery (PMTUD)**, wenn eine Firewall alle **ICMPv6-Nachrichten** blockiert?',
    answer:
      'Der Sender erhält die **ICMPv6 „Packet Too Big“**-Meldungen nicht und sendet weiterhin zu große Pakete, die unterwegs still verworfen werden (**Path MTU Black Hole**).',
  },
  {
    id: 'l3-9',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Routing-Metriken',
    question: 'Wie werden Pfadkosten aus den Einzelkosten der Links kombiniert für: (a) **Latenz**, (b) **Datenrate**, (c) **Paketfehlerrate**?',
    answer:
      '(a) **Latenz**: additiv $\\sum l_i$ (kleiner ist besser). (b) **Datenrate**: Flaschenhals $\\min_i R_i$ (größer ist besser). (c) **Paketfehlerrate**: $1 - \\prod_i (1 - p_i)$ (kleiner ist besser).',
  },
  {
    id: 'l3-10',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Distance-Vector vs. Link-State',
    question: 'Vergleiche **Distance-Vector-Routing** (z.B. RIP) und **Link-State-Routing** (z.B. OSPF).',
    answer:
      '**Distance-Vector** (Bellman-Ford): Router tauschen nur ihren Abstandsvektor mit *direkten Nachbarn* aus; dezentral, einfach, aber langsame Konvergenz und **Count-to-Infinity-Problem** (Gegenmaßnahmen: Split Horizon, Poison Reverse). **Link-State** (Dijkstra): Router fluten Link-State-Advertisements (LSAs) im gesamten Netz; jeder kennt die vollständige Topologie, schnelle Konvergenz, aber höherer Speicher-/Flutungsaufwand.',
  },
  {
    id: 'l3-11',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Inter-AS-Routing (BGP)',
    question: 'Warum wird zwischen Autonomen Systemen (**Inter-AS-Routing, BGP**) ein **Path-Vector-Verfahren** (Variante von Distance-Vector) statt Link-State eingesetzt?',
    answer:
      '1. **Skalierbarkeit**: Das gesamte Internet ist zu groß, um jedem Router alle Links zu fluten. 2. **Vertraulichkeit / Policies**: ISPs wollen ihre interne Topologie nicht offenlegen und routen primär nach geschäftlichen **Policies** (Kunde/Peer/Provider) statt rein nach Link-Kosten. Der vollständige AS-Pfad verhindert zudem Schleifen.',
  },
  {
    id: 'l3-12',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'ATM: VPI/VCI & Label Swapping',
    question: 'Wie funktioniert die Weiterleitung bei **ATM (Virtual Circuits)** mithilfe von **VPI** und **VCI**?',
    answer:
      'ATM nutzt verbindungsorientierte virtuelle Kanäle (**VCI**) gebündelt in virtuellen Pfaden (**VPI**). VPI/VCI haben nur **lokale Bedeutung** auf dem jeweiligen Link: Jeder ATM-Switch schlägt `(Eingangsport, VPI, VCI)` in seiner Tabelle nach, ersetzt das Label (**Label Swapping**) und leitet die 53-Byte-Zelle an den Ausgangsport weiter.',
  },
  {
    id: 'l3-13',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Private IPv4-Bereiche (RFC 1918) & Sonderadressen',
    question: 'Nenne die drei privaten **IPv4-Adressbereiche (RFC 1918)** sowie Loopback- und Netz-/Broadcast-Konventionen.',
    answer:
      'Privat (im öffentlichen Internet nicht geroutet): `10.0.0.0/8`, `172.16.0.0/12` (`172.16.0.0`–`172.31.255.255`) und `192.168.0.0/16`. Loopback: `127.0.0.0/8`. In jedem Subnetz ist die kleinste Adresse (alle Host-Bits 0) die **Netzadresse** und die größte (alle Host-Bits 1) die **Broadcast-Adresse** — nutzbare Host-Adressen: $2^{32-p} - 2$.',
  },
  {
    id: 'l3-14',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'IPv4-Header-Felder',
    question: 'Wozu dienen im **IPv4-Header** die Felder **IHL**, **TTL**, **Protocol** und **Flags (DF/MF)**?',
    answer:
      '**IHL** (4 Bit): Headerlänge in 32-Bit-Worten (Standard 5 = 20 Byte, da Optionen variabel sind). **TTL** (8 Bit): Hop-Zähler gegen Endlosschleifen (bei 0 verworfen + ICMP Time Exceeded). **Protocol** (8 Bit): identifiziert das Schicht-4-Protokoll (1=ICMP, 6=TCP, 17=UDP). **DF** (Don’t Fragment) verbietet Fragmentierung; **MF** (More Fragments) zeigt an, dass weitere Fragmente folgen.',
  },
  {
    id: 'l3-15',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'IPv4-Fragmentierung: Reassemblierung & Weiterfragmentierung',
    question: 'Wo werden **IPv4-Fragmente** wieder zusammengesetzt, und was passiert, wenn Fragmente auf einen Link mit noch kleinerer bzw. größerer MTU treffen?',
    answer:
      'Fragmente werden **ausschließlich am Zielhost** reassembliert (Router setzen niemals zusammen — bei größerer MTU bleiben z.B. 3 Fragmente weiterhin 3 Fragmente!). Trifft ein Fragment auf eine *kleinere* MTU, wird es vom Router **erneut fragmentiert** (unter Beibehaltung der Identification und Anpassung von Offset & MF).',
  },
  {
    id: 'l3-16',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'DHCP (DORA-Ablauf)',
    question: 'Wie erhält ein neuer Host per **DHCP** automatisch eine IP-Adresse (4 Nachrichten — **DORA**)?',
    answer:
      '1. **DHCP Discover** (Client $\\to$ Broadcast: sucht DHCP-Server). 2. **DHCP Offer** (Server schlägt IP, Subnetzmaske, Gateway, DNS & Lease-Time vor). 3. **DHCP Request** (Client $\\to$ Broadcast: nimmt ein Angebot verbindlich an). 4. **DHCP Acknowledge (ACK)** (Server bestätigt die Zuteilung).',
  },
  {
    id: 'l3-17',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'IPv6 Sonderadressen & SLAAC / NDP',
    question: 'Welche Bedeutung haben die IPv6-Adressen `::1`, `fe80::/10`, `ff00::/8` und `::ffff:0:0/96`, und wie ersetzt IPv6 ARP & DHCP?',
    answer:
      '`::1`: Loopback; `fe80::/10`: Link-Local (automatisch auf jedem Interface); `ff00::/8`: Multicast; `::ffff:0:0/96`: IPv4-mapped IPv6-Adresse. Statt ARP nutzt IPv6 **NDP (Neighbor Discovery Protocol)** über ICMPv6-Multicast; für Adresskonfiguration ohne DHCP-Server dient **SLAAC** (Router Advertisement + Interface-ID).',
  },
  {
    id: 'l3-18',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'IPv6 Basisheader (40 Byte fix)',
    question: 'Warum ist der **IPv6-Basisheader** (40 Byte) trotz doppelter Größe gegenüber IPv4 (20 Byte) für Router **effizienter** zu verarbeiten?',
    answer:
      'Der IPv6-Basisheader hat eine **feste Länge** von 40 Byte (keine variablen Optionen im Basisheader, stattdessen Extension-Header), enthält **keine Header-Prüfsumme** (kein Neuberechnen nach jedem Hop-Limit-Dekrement) und erfordert **keine Fragmentierung** durch Router — all das vereinfacht Hardware-Fast-Path-Forwarding massiv.',
  },
  {
    id: 'l3-19',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Count-to-Infinity, Split Horizon & Poison Reverse',
    question: 'Was ist das **Count-to-Infinity-Problem** beim Distance-Vector-Routing, und wie wirken **Split Horizon** und **Poison Reverse** entgegen?',
    answer:
      'Fällt ein Link aus, melden sich zwei Nachbarn gegenseitig veraltete Routen zurück, sodass die Kosten schrittweise bis $\\infty$ hochzählen („schlechte Nachrichten verbreiten sich langsam“). **Split Horizon**: Melde eine Route niemals an den Nachbarn zurück, über den sie gelernt wurde. **Poison Reverse**: Melde sie diesem Nachbarn explizit mit Kosten $\\infty$ zurück (hilft bei 2-Knoten-Schleifen, aber nicht gegen größere Schleifen).',
  },
  {
    id: 'l3-20',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'OSPF Eigenschaften & Load Balancing',
    question: 'Welche Eigenschaften hat **OSPF (Open Shortest Path First)** als Interior Gateway Protocol (IGP)?',
    answer:
      'OSPF ist ein **Link-State-Protokoll** innerhalb eines Autonomen Systems: Router fluten **LSAs** innerhalb einer **Area**, berechnen kürzeste Pfade mit **Dijkstra** anhand konfigurierbarer Interface-Kosten ($1$–$65535$) und verteilen Verkehr bei mehreren gleich günstigen Pfaden gleichmäßig per **ECMP (Equal-Cost Multi-Path Load Balancing)**.',
  },
  {
    id: 'l3-21',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'ICMP & Ping',
    question: 'Auf welcher Schicht arbeitet **ICMP**, wozu dient es, und welche Nachrichten nutzt **ping**?',
    answer:
      'ICMP ist ein Steuer- und Fehlerprotokoll auf **Schicht 3** (direkt in IP gekapselt, Protocol=1). Es meldet u.a. *Destination Unreachable*, *Time Exceeded* oder *Redirect*. **ping** nutzt **ICMP Echo Request** und **ICMP Echo Reply**, um Erreichbarkeit und Round-Trip-Time (RTT) zu testen.',
  },
  {
    id: 'l3-22',
    layer: 'l3',
    layerLabel: 'Schicht 3: Vermittlung',
    topic: 'Hierarchisches Routing & Skalierbarkeit',
    question: 'Warum ermöglicht die **hierarchische Struktur** des Internets (Präfixe/CIDR + Autonome Systeme) gute Skalierbarkeit?',
    answer:
      'Router müssen keine Einträge für Milliarden einzelne Hosts speichern, sondern aggregieren ganze Subnetze zu kurzen **CIDR-Präfixen**. Zudem trennt die Aufteilung in **Autonome Systeme (AS)** das interne Routing (IGP wie OSPF) vom globalen Inter-AS-Routing (BGP).',
  },

  // =========================================================================
  // Schicht 4: Transportschicht — NUR bis exkl. TCP Congestion Control!
  // (Transportschicht Skript S. 1–49)
  // =========================================================================
  {
    id: 'l4-1',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'Aufgabe der Transportschicht',
    question: 'Wie unterscheidet sich die Adressierung auf der **Vermittlungsschicht** von der auf der **Transportschicht**?',
    answer:
      'Die Vermittlungsschicht (IP) liefert **Host-zu-Host** (Rechneradressierung via IP-Adresse). Die Transportschicht (TCP/UDP) liefert **Prozess-zu-Prozess** (Ende-zu-Ende zwischen Anwendungen) mittels **Portnummern** (Multiplexing / Demultiplexing).',
  },
  {
    id: 'l4-2',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP vs. UDP',
    question: 'Vergleiche **TCP** und **UDP** hinsichtlich Verbindungsmodell, Zuverlässigkeit, Flusskontrolle und typischer Anwendungen.',
    answer:
      '**TCP**: verbindungsorientiert, zuverlässiger Bytestrom (Sequenznummern, ACKs, Neuübertragung), Flusskontrolle (Sliding Window), 20 Byte Basisheader; z.B. HTTP, SSH, E-Mail. **UDP**: verbindungslos, unzuverlässig (Best-Effort-Datagramme), keine Flusskontrolle, minimaler 8-Byte-Header, geringe Latenz; z.B. DNS, VoIP, Live-Streaming, QUIC.',
  },
  {
    id: 'l4-3',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'Socket-Identifikation (4-Tupel)',
    question: 'Wodurch wird eine **TCP-Verbindung** eindeutig identifiziert?',
    answer:
      'Durch das **4-Tupel**: `(Quell-IP, Quell-Port, Ziel-IP, Ziel-Port)`. Dadurch kann ein Webserver auf demselben Port (z.B. 443) gleichzeitig tausende Verbindungen zu verschiedenen Clients über separate Sockets bedienen.',
  },
  {
    id: 'l4-4',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP Socket-Primitive',
    question: 'Nenne die typische Reihenfolge der **Socket-Systemaufrufe** auf einem **TCP-Server** und einem **TCP-Client**.',
    answer:
      '**Server** (passiv): `socket()` $\\to$ `bind()` $\\to$ `listen()` $\\to$ `accept()` $\\to$ `read()/write()` $\\to$ `close()`. **Client** (aktiv): `socket()` $\\to$ `connect()` $\\to$ `write()/read()` $\\to$ `close()`.',
  },
  {
    id: 'l4-5',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP Three-Way-Handshake',
    question: 'Wie läuft der **TCP Three-Way-Handshake** ab, und warum genügen zwei Nachrichten nicht?',
    answer:
      '1. Client $\\to$ Server: `SYN`, $\\text{SEQ}=x$. 2. Server $\\to$ Client: `SYN+ACK`, $\\text{SEQ}=y, \\text{ACK}=x+1$. 3. Client $\\to$ Server: `ACK`, $\\text{SEQ}=x+1, \\text{ACK}=y+1$. Bei nur zwei Nachrichten könnten verzögerte, duplizierte alte `SYN`-Pakete eine halboffene Verbindung auf dem Server öffnen; erst das 3. Paket bestätigt beide Richtungen und die frischen initialen Sequenznummern (ISN).',
  },
  {
    id: 'l4-6',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP Verbindungsabbau & TIME_WAIT',
    question: 'Wie wird eine **TCP-Verbindung** regulär abgebaut (4-Wege-Abbau), und wozu dient der Zustand **TIME_WAIT**?',
    answer:
      'Jede Richtung wird unabhängig per `FIN` und `ACK` geschlossen (Half-Close möglich: `FIN` $\\to$ `ACK`, dann Gegenrichtung `FIN` $\\to$ `ACK`). Der Zustand **TIME_WAIT** ($2 \\cdot \\text{MSL}$) beim aktiven Schließer stellt sicher, dass ein verlorenes letztes `ACK` erneut gesendet werden kann und keine verspäteten Segmente einer alten Verbindung eine neue Verbindung auf demselben 4-Tupel stören.',
  },
  {
    id: 'l4-7',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP Flusskontrolle (Sliding Window)',
    question: 'Wie schützt die **TCP-Flusskontrolle** den Empfänger vor Überlastung, und was passiert bei `rwnd = 0`?',
    answer:
      'Der Empfänger meldet in jedem Segment im Feld **Window Size (`rwnd`)** seinen aktuell freien Pufferplatz: $\\text{rwnd} = \\text{RcvBuffer} - (\\text{LastByteRcvd} - \\text{LastByteRead})$. Der Sender hält $\\text{LastByteSent} - \\text{LastByteAcked} \\le \\text{rwnd}$. Bei `rwnd = 0` stoppt der Sender reguläre Daten und sendet periodisch kleine **Window-Probe-Segmente** (1 Byte), um einen Deadlock zu vermeiden, falls das spätere Window-Update verloren geht.',
  },
  {
    id: 'l4-8',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'Silly Window Syndrome',
    question: 'Was ist das **Silly Window Syndrome (SWS)** bei TCP und wie wird es auf Empfänger- bzw. Senderseite verhindert?',
    answer:
      'Wenn der Empfänger Daten sehr langsam (z.B. byteweise) aus dem vollen Puffer liest und sofort winzige Fenster (`rwnd = 1`) meldet, schickt der Sender ineffiziente Mini-Segmente (40 Byte Header für 1 Byte Nutzdaten). **Gegenmaßnahmen**: Empfängerseite (**Clark**): erst wieder `rwnd > 0` melden, wenn mind. 1 MSS oder halber Puffer frei ist. Senderseite (**Nagle-Algorithmus**): kleine Schreibvorgänge sammeln, bis ein volles MSS vorliegt oder alle unbestätigten Daten quittiert sind.',
  },
  {
    id: 'l4-9',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP Pseudo-Header & Prüfsumme',
    question: 'Worüber wird die **TCP-/UDP-Prüfsumme** berechnet und warum enthält sie einen **Pseudo-Header**?',
    answer:
      'Sie ist die 16-Bit-Einerkomplement-Summe über **Pseudo-Header + Transport-Header + Nutzdaten**. Der **Pseudo-Header** enthält u.a. Quell-IP, Ziel-IP, Protokoll und Segmentlänge aus dem IP-Header — so erkennt der Empfänger auch fehlgeleitete Pakete (verfälschte IP-Adressen), was besonders bei IPv6 (ohne eigene IP-Header-Prüfsumme) wichtig ist.',
  },
  {
    id: 'l4-10',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP Neuübertragung (Fast Retransmit)',
    question: 'Auf welche zwei Ereignisse hin überträgt TCP ein verlorenes Segment erneut (ohne Staukontrolle)?',
    answer:
      '1. **Timeout (RTO)**: Der Retransmission-Timer läuft ab, bevor das älteste unbestätigte Segment quittiert wird. 2. **Fast Retransmit (3 Duplicate ACKs)**: Trifft das gleiche kumulative ACK insgesamt viermal ein (1 Original + 3 Duplikate), überträgt der Sender das fehlende Segment sofort ohne auf den Timeout zu warten.',
  },
  {
    id: 'l4-11',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'Welche IP-Probleme behebt TCP?',
    question: 'Welche typischen Probleme der unzuverlässigen Vermittlungsschicht (IP) muss eine zuverlässige Transportschicht (TCP) ausgleichen?',
    answer:
      '1. **Paketverlust** (Timeout / Fast Retransmit), 2. **Umordnung / Reordering** (Sequenznummern + Pufferung), 3. **Duplikate** (Erkennung über Sequenznummern), 4. **Bitfehler** (16-Bit-Prüfsumme inkl. Pseudo-Header), 5. **Begrenzte Paketgröße** (Zerlegung des Bytestroms in Segmente $\\le$ MSS).',
  },
  {
    id: 'l4-12',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'Portbereiche & Well-Known Ports',
    question: 'Wie ist der 16-Bit-Portraum (0–65535) aufgeteilt, und welche **Well-Known Ports** gehören zu HTTP, HTTPS, SSH, DNS und SMTP?',
    answer:
      '**Well-Known Ports**: $0$–$1023$ (standardisierte Dienste); **Registered Ports**: $1024$–$49151$; **Dynamic/Ephemeral Ports**: $49152$–$65535$ (temporäre Client-Ports). Beispiele: **SSH = 22**, **SMTP = 25**, **DNS = 53**, **HTTP = 80**, **HTTPS = 443**.',
  },
  {
    id: 'l4-13',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP-Header-Flags',
    question: 'Welche Bedeutung haben die sechs klassischen **TCP-Header-Flags** `SYN`, `ACK`, `FIN`, `RST`, `PSH` und `URG`?',
    answer:
      '`SYN`: Verbindungsaufbau / Sequenznummer synchronisieren; `ACK`: Quittungsnummer-Feld ist gültig; `FIN`: reguläres Ende des eigenen Sendestroms (Half-Close); `RST`: sofortiger Verbindungsabbruch (Reset); `PSH`: Daten unverzüglich an Anwendung durchreichen; `URG`: Urgent-Pointer-Feld ist gültig.',
  },
  {
    id: 'l4-14',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP-Optionen (MSS, Window Scale, SACK)',
    question: 'Wozu dienen die **TCP-Header-Optionen** **MSS**, **Window Scale** und **SACK**?',
    answer:
      '**MSS (Maximum Segment Size)**: handelt im `SYN` die maximale Nutzdatengröße je Segment aus (meist $\\text{MTU} - 40\\,\\text{B}$, verhindert IP-Fragmentierung). **Window Scale**: multipliziert das 16-Bit-Window-Feld ($\\le 65\\,535\\,\\text{B}$) mit $2^s$ für schnelle Netze mit großem BDP. **SACK (Selective ACK)**: erlaubt das gezielte Quittieren bereits empfangener Out-of-Order-Blöcke.',
  },
  {
    id: 'l4-15',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP-Zustandsautomat (CLOSE_WAIT vs. TIME_WAIT)',
    question: 'Worin unterscheiden sich die TCP-Zustände **`CLOSE_WAIT`** und **`TIME_WAIT`** beim Verbindungsabbau?',
    answer:
      '**`CLOSE_WAIT`** tritt beim *passiven* Schließer auf, nachdem er ein `FIN` empfangen und mit `ACK` bestätigt hat — er wartet darauf, dass die eigene Anwendung `close()` aufruft und ebenfalls ein `FIN` sendet. **`TIME_WAIT`** tritt beim *aktiven* Schließer nach dem letzten `ACK` auf ($2\\cdot\\text{MSL}$), um ein ggf. verlorenes letztes `ACK` zu wiederholen und alte Segmente aus dem Netz abklingen zu lassen.',
  },
  {
    id: 'l4-16',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP Half-Close vs. RST',
    question: 'Was bedeutet **Half-Close** bei TCP, und wie unterscheidet sich `FIN` von `RST`?',
    answer:
      'Da TCP eine **Vollduplex-Verbindung** ist, beendet ein `FIN` nur die eigene Senderichtung (**Half-Close**): Die Gegenstelle darf weiterhin Daten senden, bis sie selbst `FIN` schickt. Ein `RST` bricht hingegen beide Richtungen sofort und unangekündigt ab.',
  },
  {
    id: 'l4-17',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP Bytestrom vs. Nachrichtenorientierung',
    question: 'Warum spricht man bei TCP von einem **Bytestrom** (Stream) statt von einzelnen Nachrichten?',
    answer:
      'TCP kennt keine Anwendungsgrenzen: Mehrere `write()`-Aufrufe können zu einem Segment zusammengefasst oder ein großes `write()` in mehrere Segmente zerlegt werden. Die Sequenznummern zählen **Bytes**, nicht Segmente — die Anwendung muss Nachrichtengrenzen bei Bedarf selbst definieren.',
  },
  {
    id: 'l4-18',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'Reaktion des TCP-Empfängers (Delayed ACK)',
    question: 'Wie reagiert ein TCP-Empfänger auf (a) ein erwartetes In-Order-Segment und (b) ein Out-of-Order-Segment (Lücke)?',
    answer:
      '(a) **In-Order-Segment**: Oft **Delayed ACK** (wartet kurz, z.B. bis zu 200–500 ms oder bis zum 2. Segment, um ACKs zu bündeln bzw. per Piggybacking mitzusenden). (b) **Out-of-Order-Segment**: Puffert das Segment und sendet **sofort ein Duplicate ACK** mit der Sequenznummer des fehlenden Bytes (Auslöser für Fast Retransmit).',
  },
  {
    id: 'l4-19',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'UDP-Header & QUIC',
    question: 'Welche vier Felder hat der **8-Byte-UDP-Header**, und warum setzen moderne Protokolle wie **QUIC (HTTP/3)** auf UDP auf?',
    answer:
      'UDP-Header (je 16 Bit): **Source Port**, **Destination Port**, **Length**, **Checksum**. Protokolle wie **QUIC** nutzen UDP als Basis, um im User-Space verbindungsorientierte, verschlüsselte, zuverlässige Übertragung mit **geringerer Latenz** (schnellerer Handshake, mehrere unabhängige Streams ohne TCP-Head-of-Line-Blocking) umzusetzen.',
  },
  {
    id: 'l4-20',
    layer: 'l4',
    layerLabel: 'Schicht 4: Transport',
    topic: 'TCP-Sequenznummern bei SYN, FIN und reinem ACK',
    question: 'Welche TCP-Steuersegmente verbrauchen eine **Sequenznummer** und welche nicht?',
    answer:
      '`SYN` und `FIN` verbrauchen jeweils genau **1 Sequenznummer** (damit sie zuverlässig per `ACK` bestätigt werden können). Ein **reines `ACK`** ohne Nutzdaten verbraucht **keine** Sequenznummer (sonst würden ACKs endlos bestätigt werden müssen).',
  },
];

export interface FlashcardTaskData extends TaskData {
  flashcard: DatkomFlashcard;
  availableLayers: typeof DATKOM_LAYERS;
  deckSize: number;
  deck?: DatkomFlashcard[];
}

export function generateDatkomFlashcard(query?: Record<string, unknown>): FlashcardTaskData {
  const rawLayer = typeof query?.layer === 'string' ? query.layer : 'all';
  const validLayer: DatkomLayerId =
    rawLayer === 'intro' || rawLayer === 'l1' || rawLayer === 'l2' || rawLayer === 'l3' || rawLayer === 'l4'
      ? rawLayer
      : 'all';

  const pool =
    validLayer === 'all'
      ? DATKOM_FLASHCARDS
      : DATKOM_FLASHCARDS.filter((c) => c.layer === validLayer);

  const excludeId = typeof query?.exclude === 'string' ? query.exclude : null;
  const filtered = excludeId && pool.length > 1 ? pool.filter((c) => c.id !== excludeId) : pool;
  const card = filtered[Math.floor(Math.random() * filtered.length)];
  const includeDeck = query?.deck === '1';

  return {
    type: 'datkom_flashcards',
    mathQuery: '',
    answer: card.answer,
    prompt: card.question,
    explanation: [card.answer],
    flashcard: card,
    availableLayers: DATKOM_LAYERS,
    deckSize: pool.length,
    ...(includeDeck ? { deck: pool } : {}),
  };
}
