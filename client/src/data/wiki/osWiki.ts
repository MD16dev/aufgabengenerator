import type { WikiArticle } from './types';

export const OS_WIKI_ARTICLES: WikiArticle[] = [
  {
    slug: 'bus-adressuebersetzung-paging',
    title: 'Virtueller Speicher & Adressübersetzung (Paging)',
    moduleId: 'os',
    category: 'speicher',
    categoryLabel: 'Speicherverwaltung',
    summary:
      'Bei **Paging** wird der virtuelle Adressraum in gleich große **Seiten (Pages)** und der physische Hauptspeicher in **Kacheln (Frames)** zerlegt. Die **MMU** übersetzt virtuelle in physische Adressen mithilfe der **Seitentabelle** (beschleunigt durch den **TLB**).',
    tags: ['Paging', 'Seitentabelle', 'VPN', 'PFN', 'Offset', 'MMU', 'TLB', 'Page Fault'],
    infobox: [
      { label: 'Modul', value: 'Betriebssysteme (BUS)' },
      { label: 'Aufteilung', value: 'Virtuelle Adresse = `VPN | Offset`' },
      { label: 'Offset-Bits', value: '$\\log_2(\\text{Seitengröße})$' },
      { label: 'Physische Adresse', value: '`PFN | Offset` (Offset bleibt gleich!)' },
    ],
    sections: [
      {
        heading: 'Ablauf der Adressübersetzung',
        body: [
          '1. Zerlege die virtuelle Adresse in die oberen Bits (**VPN**, Virtual Page Number) und die unteren $\\log_2(\\text{Seitengröße})$ Bits (**Offset**).',
          '2. Schlage die VPN in der **Seitentabelle** nach. Ist das **Present-/Valid-Bit = 0**, tritt ein **Page Fault** auf (Betriebssystem lädt Seite von Platte).',
          '3. Bei Present-Bit = 1 liefert der Eintrag die **PFN** (Page Frame Number). Die physische Adresse entsteht durch Konkatenation von `PFN` und unverändertem `Offset`.',
        ],
        diagram: 'paging_mmu',
        diagramCaption: 'Hardware-Adressübersetzung (MMU): VPN wird über die Seitentabelle in PFN übersetzt; der Offset bleibt unverändert.',
      },
    ],
    example: {
      title: 'Rechenbeispiel: 4-KiB-Seiten ($2^{12}$ Byte)',
      steps: [
        'Seitengröße $4\\,\\text{KiB} = 2^{12}\\,\\text{B} \\Rightarrow$ die unteren **12 Bit** (3 Hex-Stellen) sind der **Offset**.',
        'Virtuelle Adresse `0x2A3F`: VPN = `0x2`, Offset = `0xA3F`.',
        'Steht in der Seitentabelle für VPN `2` die PFN `0x7` (Valid=1), lautet die physische Adresse `0x7A3F`.',
      ],
    },
    examTips: [
      'Der **Offset** wird bei der Adressübersetzung **niemals** verändert — nur die Seitennummer (VPN $\\to$ PFN)!',
    ],
    relatedSlugs: ['bus-cpu-scheduling'],
    practiceTasks: [
      { moduleId: 'os', taskId: 'os_page_table', label: 'Adressübersetzung üben' },
      { moduleId: 'os', taskId: 'os_bus_anki', label: 'BUS Quizfragen üben' },
    ],
  },
  {
    slug: 'bus-cpu-scheduling',
    title: 'CPU-Scheduling (FIFO, SJF & Round Robin)',
    moduleId: 'os',
    category: 'scheduling',
    categoryLabel: 'Prozesse & Scheduling',
    summary:
      'Der **CPU-Scheduler** entscheidet, welcher bereite Prozess als Nächstes die CPU erhält. Klassische Verfahren sind **FIFO (FCFS)**, **SJF (Shortest Job First)** und das präemptive **Round Robin** mit Zeitscheibe (Quantum).',
    tags: ['Scheduling', 'FIFO', 'FCFS', 'SJF', 'Round Robin', 'Gantt', 'Wartezeit', 'Quantum'],
    infobox: [
      { label: 'Modul', value: 'Betriebssysteme (BUS)' },
      { label: 'Wartezeit', value: '$W_i = t_{\\text{Ende},i} - t_{\\text{Ankunft},i} - t_{\\text{Burst},i}$' },
      { label: 'Präemptiv', value: 'Round Robin (Quantum $Q$)' },
      { label: 'Nicht-präemptiv', value: 'FIFO (FCFS), SJF' },
    ],
    sections: [
      {
        heading: 'Die drei Kernverfahren',
        body: [
          '**FIFO / FCFS**: Prozesse laufen streng in Ankunftsreihenfolge bis zum Ende (einfach, aber **Convoy-Effekt** durch lange Prozesse).',
          '**SJF (non-preemptive)**: Bei freier CPU wird der verfügbare Prozess mit der kürzesten Burst-Zeit gewählt (minimiert die mittlere Wartezeit, kann aber lange Prozesse verhungern lassen).',
          '**Round Robin (RR)**: Jeder Prozess erhält maximal ein **Quantum $Q$**; ist er danach nicht fertig, reiht er sich wieder hinten in der Ready-Queue ein (gute Antwortzeiten für interaktive Systeme).',
        ],
        table: {
          headers: ['Verfahren', 'Präemptiv?', 'Stärke', 'Schwäche / Risiko'],
          rows: [
            ['FIFO (FCFS)', 'Nein', 'Einfach, kein Starvation', 'Convoy-Effekt (lange Wartezeiten)'],
            ['SJF', 'Nein', 'Minimale mittlere Wartezeit', 'Starvation langer Prozesse; Burst unbekannt'],
            ['Round Robin', 'Ja (Quantum $Q$)', 'Fair, gute Antwortzeiten', 'Context-Switch-Overhead bei zu kleinem $Q$'],
          ],
        },
      },
    ],
    example: {
      title: 'Beispiel: Wartezeit berechnen',
      steps: [
        'Prozess $P_2$ kommt zur Zeit $t = 1$ an, hat Burst-Zeit $4$ und wird bei $t = 9$ fertig.',
        'Wartezeit von $P_2$: $W_2 = 9 - 1 - 4 = 4$ Zeiteinheiten.',
        'Die durchschnittliche Wartezeit ist der arithmetische Mittelwert $\\frac{1}{n}\\sum W_i$.',
      ],
    },
    examTips: [
      'Bei **Round Robin** immer genau beachten, dass neu ankommende Prozesse *während* eines Quantums in die Ready-Queue eingereiht werden, bevor der unterbrochene Prozess wieder ans Ende kommt.',
    ],
    relatedSlugs: ['bus-adressuebersetzung-paging'],
    practiceTasks: [
      { moduleId: 'os', taskId: 'os_scheduling_gantt', label: 'Scheduling Gantt (Drag & Drop) üben' },
      { moduleId: 'os', taskId: 'os_scheduling_wait', label: 'Durchschnittliche Wartezeit üben' },
    ],
  },
];
