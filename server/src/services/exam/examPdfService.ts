import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import type {
  TaskData,
  TreeNodeJSON,
  GraphJSON,
  LineCodeJSON,
  QamConstellationJSON,
  ExamTableJSON,
} from '../math/types';

const TASK_EXAM_TITLES: Record<string, string> = {
  datkom_l1_nyquist_shannon: 'Signalübertragung: Nyquist und Shannon',
  datkom_l1_latency_bdp_dbm: 'Latenz, Bandbreiten-Verzögerungsprodukt und Dämpfung',
  datkom_l1_cdm: 'Code Division Multiplexing (CDM)',
  datkom_l1_line_codes: 'Leitungscodes',
  datkom_l1_qam: '8-QAM',
  datkom_l2_bit_stuffing: 'Bit-Stuffing (HDLC)',
  datkom_l2_char_stuffing: 'Character-Stuffing',
  datkom_l2_crc: 'CRC (Cyclic Redundancy Check)',
  datkom_l2_hamming: 'Hamming-Code',
  datkom_l2_cross_parity: '2D-Kreuzparität',
  datkom_l2_fec_codebook: 'Fehlerkorrigierende Codes',
  datkom_l2_per_parity: 'Paketfehlerrate und Parität',
  datkom_l2_arq_efficiency: 'Flusskontrolle: Übertragungszeit und Auslastung',
  datkom_l2_saw_ber: 'Stop-and-Wait bei Bitfehlern',
  datkom_l2_aloha_csma: 'Medienzugriff (ALOHA / CSMA)',
  datkom_l2_collision_window: 'CSMA/CD Kollisionsfenster',
  datkom_l2_stp: 'Spanning Tree Protocol (STP)',
  datkom_l3_subnetting: 'Internet Protocol (IP)',
  datkom_l3_nat_table: 'Network Address Translation (NAT)',
  datkom_l3_fragmentation: 'IP-Fragmentierung',
  datkom_l3_ip_header_ipv6: 'IPv4-Header und IPv6-Adressierung',
  datkom_l3_pmtud: 'Path MTU Discovery (PMTUD)',
  datkom_l3_distance_vector: 'Distance-Vector-Routing (Bellman-Ford)',
  datkom_l3_dv_table: 'Distance-Vector-Routing',
  datkom_l3_dijkstra_routing: 'Dijkstra-Algorithmus',
  datkom_l3_arp_traceroute: 'ARP und Traceroute',
  datkom_l4_tcp_seq_ack: 'TCP Sequenz- und Quittungsnummern',
  datkom_l4_tcp_flow_control: 'TCP Flusskontrolle',
  datkom_l4_checksum: 'Internet-Prüfsumme',
  buk_knowledge: 'Wissensfrage',
  buk_proof_rice: 'Satz von Rice & Entscheidbarkeit',
  buk_proof_reductions: 'Reduktionen & Semi-Entscheidbarkeit',
  buk_proof_tm_ram: 'Turing- & Registermaschinen',
  buk_proof_loop_while: 'LOOP, WHILE & Ackermann',
  buk_proof_pcp: 'Postsches Korrespondenzproblem (PCP)',
  buk_proof_np_membership: 'P, NP & Cook-Levin',
  buk_proof_np_reductions: 'NP-Vollständigkeit & Reduktionen',
  buk_proof_classification: 'Komplexitäts-Einordnung & Approximation',
};

function stripStepPrefix(instruction: string): string {
  return instruction
    .replace(/^Schritt\s+\d+\s*(\([^)]*\))?\s*:\s*/i, (_, paren) => (paren ? `${paren} ` : ''))
    .trim();
}

const execFileAsync = promisify(execFile);

export interface PdfExamItem {
  taskTypeId: string;
  category: string;
  maxPoints: number;
  task?: TaskData;
}

export interface PdfExportPayload {
  moduleId: string;
  moduleLabel: string;
  durationMin: number;
  includeSolutions: boolean;
  items: PdfExamItem[];
}

const FORBIDDEN_TEX = /\\(write18|immediate|write|openin|openout|read|input|include|catcode|directlua|documentclass|usepackage|newwrite|csname|expandafter|def|let|gdef|edef|xdef)\b/gi;

function sanitizeLatexFragment(str: string): string {
  return str.replace(FORBIDDEN_TEX, '');
}

const UNICODE_TO_TEX: [RegExp, string][] = [
  [/→/g, '$\\to$'],
  [/←/g, '$\\leftarrow$'],
  [/↔/g, '$\\leftrightarrow$'],
  [/⇒/g, '$\\Rightarrow$'],
  [/⇔/g, '$\\Leftrightarrow$'],
  [/≤/g, '$\\le$'],
  [/≥/g, '$\\ge$'],
  [/≠/g, '$\\neq$'],
  [/×/g, '$\\times$'],
  [/·/g, '$\\cdot$'],
  [/±/g, '$\\pm$'],
  [/∞/g, '$\\infty$'],
  [/∈/g, '$\\in$'],
  [/∉/g, '$\\notin$'],
  [/∅/g, '$\\emptyset$'],
  [/∪/g, '$\\cup$'],
  [/∩/g, '$\\cap$'],
  [/⊆/g, '$\\subseteq$'],
  [/ℝ/g, '$\\mathbb{R}$'],
  [/ℤ/g, '$\\mathbb{Z}$'],
  [/ℕ/g, '$\\mathbb{N}$'],
  [/ℚ/g, '$\\mathbb{Q}$'],
  [/ℂ/g, '$\\mathbb{C}$'],
  [/𝔽/g, '$\\mathbb{F}$'],
  [/φ/g, '$\\varphi$'],
  [/λ/g, '$\\lambda$'],
  [/α/g, '$\\alpha$'],
  [/β/g, '$\\beta$'],
  [/γ/g, '$\\gamma$'],
  [/Δ/g, '$\\Delta$'],
  [/Σ/g, '$\\Sigma$'],
  [/π/g, '$\\pi$'],
  [/✓/g, '$\\checkmark$'],
  [/✗/g, '$\\times$'],
  [/≈/g, '$\\approx$'],
  [/≡/g, '$\\equiv$'],
  [/−/g, '$-$'],
  [/⌊/g, '$\\lfloor$'],
  [/⌋/g, '$\\rfloor$'],
  [/⌈/g, '$\\lceil$'],
  [/⌉/g, '$\\rceil$'],
  [/⁰/g, '$^0$'],
  [/¹/g, '$^1$'],
  [/²/g, '$^2$'],
  [/³/g, '$^3$'],
  [/⁴/g, '$^4$'],
  [/⁵/g, '$^5$'],
  [/⁶/g, '$^6$'],
  [/⁷/g, '$^7$'],
  [/⁸/g, '$^8$'],
  [/⁹/g, '$^9$'],
  [/₀/g, '$_0$'],
  [/₁/g, '$_1$'],
  [/₂/g, '$_2$'],
  [/₃/g, '$_3$'],
  [/₄/g, '$_4$'],
  [/₅/g, '$_5$'],
  [/₆/g, '$_6$'],
  [/₇/g, '$_7$'],
  [/₈/g, '$_8$'],
  [/₉/g, '$_9$'],
  [/–/g, '--'],
  [/—/g, '---'],
  [/…/g, '\\dots{}'],
  [/„/g, '"`'],
  [/“/g, '"\''],
  [/”/g, '"\''],
  [/ε/g, '$\\varepsilon$'],
  [/∧/g, '$\\land$'],
  [/∨/g, '$\\lor$'],
  [/¬/g, '$\\neg$'],
  [/⟨/g, '$\\langle$'],
  [/⟩/g, '$\\rangle$'],
  [/⊥/g, '$\\bot$'],
  [/ₘ/g, '$_m$'],
  [/ₚ/g, '$_p$'],
];

function replaceUnicodeForText(str: string): string {
  let out = str;
  for (const [re, rep] of UNICODE_TO_TEX) {
    out = out.replace(re, rep);
  }
  return out;
}

function replaceUnicodeForMath(str: string): string {
  return str
    .replace(/→/g, '\\to ')
    .replace(/←/g, '\\leftarrow ')
    .replace(/↔/g, '\\leftrightarrow ')
    .replace(/⇒/g, '\\Rightarrow ')
    .replace(/⇔/g, '\\Leftrightarrow ')
    .replace(/≤/g, '\\le ')
    .replace(/≥/g, '\\ge ')
    .replace(/≠/g, '\\neq ')
    .replace(/×/g, '\\times ')
    .replace(/·/g, '\\cdot ')
    .replace(/±/g, '\\pm ')
    .replace(/∞/g, '\\infty ')
    .replace(/∈/g, '\\in ')
    .replace(/∉/g, '\\notin ')
    .replace(/∅/g, '\\emptyset ')
    .replace(/∪/g, '\\cup ')
    .replace(/∩/g, '\\cap ')
    .replace(/⊆/g, '\\subseteq ')
    .replace(/ℝ/g, '\\mathbb{R}')
    .replace(/ℤ/g, '\\mathbb{Z}')
    .replace(/ℕ/g, '\\mathbb{N}')
    .replace(/ℚ/g, '\\mathbb{Q}')
    .replace(/ℂ/g, '\\mathbb{C}')
    .replace(/𝔽/g, '\\mathbb{F}')
    .replace(/φ/g, '\\varphi ')
    .replace(/λ/g, '\\lambda ')
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/γ/g, '\\gamma ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/Σ/g, '\\Sigma ')
    .replace(/π/g, '\\pi ')
    .replace(/✓/g, '\\checkmark ')
    .replace(/✗/g, '\\times ')
    .replace(/≈/g, '\\approx ')
    .replace(/≡/g, '\\equiv ')
    .replace(/−/g, '-')
    .replace(/⌊/g, '\\lfloor ')
    .replace(/⌋/g, '\\rfloor ')
    .replace(/⌈/g, '\\lceil ')
    .replace(/⌉/g, '\\rceil ')
    .replace(/⁰/g, '^0')
    .replace(/¹/g, '^1')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/⁵/g, '^5')
    .replace(/⁶/g, '^6')
    .replace(/⁷/g, '^7')
    .replace(/⁸/g, '^8')
    .replace(/⁹/g, '^9')
    .replace(/₀/g, '_0')
    .replace(/₁/g, '_1')
    .replace(/₂/g, '_2')
    .replace(/₃/g, '_3')
    .replace(/₄/g, '_4')
    .replace(/₅/g, '_5')
    .replace(/₆/g, '_6')
    .replace(/₇/g, '_7')
    .replace(/₈/g, '_8')
    .replace(/₉/g, '_9')
    .replace(/–/g, '-')
    .replace(/—/g, '-')
    .replace(/…/g, '\\dots ')
    .replace(/ε/g, '\\varepsilon ')
    .replace(/∧/g, '\\land ')
    .replace(/∨/g, '\\lor ')
    .replace(/¬/g, '\\neg ')
    .replace(/⟨/g, '\\langle ')
    .replace(/⟩/g, '\\rangle ')
    .replace(/⊥/g, '\\bot ')
    .replace(/ₘ/g, '_m')
    .replace(/ₚ/g, '_p');
}

function htmlToLatex(input: string): string {
  return sanitizeLatexFragment(input)
    .replace(/<strong>([\s\S]*?)<\/strong>/gi, '\\textbf{$1}')
    .replace(/<b>([\s\S]*?)<\/b>/gi, '\\textbf{$1}')
    .replace(/<em>([\s\S]*?)<\/em>/gi, '\\textit{$1}')
    .replace(/<i>([\s\S]*?)<\/i>/gi, '\\textit{$1}')
    .replace(/<code>([\s\S]*?)<\/code>/gi, '\\texttt{$1}')
    .replace(/\*\*([^*\n]+)\*\*/g, '\\textbf{$1}')
    .replace(/`([^`\n]+)`/g, '\\texttt{$1}')
    .replace(/<br\s*\/?>/gi, ' \\\\\n')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function escapeLatexText(text: string): string {
  const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith('$$') && part.endsWith('$$') && part.length >= 4) {
        const inner = replaceUnicodeForMath(sanitizeLatexFragment(part.slice(2, -2)));
        return `\\[${inner}\\]`;
      }
      if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
        return replaceUnicodeForMath(sanitizeLatexFragment(part));
      }
      const escaped = part
        .replace(/(?<!\\)&/g, '\\&')
        .replace(/(?<!\\)%/g, '\\%')
        .replace(/(?<!\\)#/g, '\\#')
        .replace(/(?<!\\)_/g, '\\_')
        .replace(/\^/g, '\\textasciicircum{}')
        .replace(/(?<!\\)\$/g, '\\$');
      return replaceUnicodeForText(escaped);
    })
    .join('');
}

function escapeInlineCodeForLatex(code: string): string {
  const escaped = sanitizeLatexFragment(code)
    .replace(/\\/g, '\\textbackslash{}')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/&/g, '\\&')
    .replace(/%/g, '\\%')
    .replace(/#/g, '\\#')
    .replace(/_/g, '\\_')
    .replace(/\^/g, '\\textasciicircum{}')
    .replace(/\$/g, '\\$')
    .replace(/~/g, '\\textasciitilde{}');
  return `\\texttt{${replaceUnicodeForText(escaped)}}`;
}

function formatInlineBukMarkdown(line: string): string {
  const mathTokens: string[] = [];
  const codeTokens: string[] = [];

  // 1. Protect display and inline math so Markdown delimiters inside math stay intact
  let work = sanitizeLatexFragment(line).replace(/(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g, (match) => {
    const idx = mathTokens.length;
    if (match.startsWith('$$') && match.endsWith('$$') && match.length >= 4) {
      mathTokens.push(`\\[${replaceUnicodeForMath(match.slice(2, -2).trim())}\\]`);
    } else {
      mathTokens.push(replaceUnicodeForMath(match));
    }
    return `\uE000${idx}\uE001`;
  });

  // 2. Protect inline code spans
  work = work.replace(/`([^`\n]+)`/g, (_, inner: string) => {
    const idx = codeTokens.length;
    codeTokens.push(escapeInlineCodeForLatex(inner));
    return `\uE002${idx}\uE003`;
  });

  // 3. Escape LaTeX specials and replace Unicode in plain prose
  work = work
    .replace(/(?<!\\)&/g, '\\&')
    .replace(/(?<!\\)%/g, '\\%')
    .replace(/(?<!\\)#/g, '\\#')
    .replace(/(?<!\\)_/g, '\\_')
    .replace(/\^/g, '\\textasciicircum{}')
    .replace(/(?<!\\)\$/g, '\\$')
    .replace(/~/g, '\\textasciitilde{}');
  work = replaceUnicodeForText(work);

  // 4. Convert HTML and Markdown emphasis (works even when wrapping math placeholders)
  work = work
    .replace(/<strong>([\s\S]*?)<\/strong>/gi, '\\textbf{$1}')
    .replace(/<b>([\s\S]*?)<\/b>/gi, '\\textbf{$1}')
    .replace(/<em>([\s\S]*?)<\/em>/gi, '\\textit{$1}')
    .replace(/<i>([\s\S]*?)<\/i>/gi, '\\textit{$1}')
    .replace(/<code>([\s\S]*?)<\/code>/gi, '\\texttt{$1}')
    .replace(/<br\s*\/?>/gi, ' \\\\\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*([^*\n]+?)\*\*/g, '\\textbf{$1}')
    .replace(/(?<!\*)\*(?!\s)([^*\n]+?)(?<!\s)\*(?!\*)/g, '\\textit{$1}');

  // 5. Restore protected inline code and math tokens
  work = work.replace(/\uE002(\d+)\uE003/g, (_, i) => codeTokens[Number(i)] ?? '');
  work = work.replace(/\uE000(\d+)\uE001/g, (_, i) => mathTokens[Number(i)] ?? '');
  return work.trim();
}

function formatBukMarkdownToLatex(text: string): string {
  const rawLines = text.replace(/\r\n/g, '\n').split('\n');
  const out: string[] = [];
  let openList: 'enumerate' | 'itemize' | null = null;

  const closeList = () => {
    if (openList === 'enumerate') {
      out.push('\\end{enumerate}');
    } else if (openList === 'itemize') {
      out.push('\\end{itemize}');
    }
    openList = null;
  };

  for (let i = 0; i < rawLines.length; i++) {
    const trimmed = rawLines[i].trim();

    if (trimmed === '') {
      closeList();
      if (out.length > 0 && out[out.length - 1] !== '') {
        out.push('');
      }
      continue;
    }

    // Fenced code block ``` ... ```
    if (trimmed.startsWith('```')) {
      closeList();
      const codeLines: string[] = [];
      let j = i + 1;
      while (j < rawLines.length && !rawLines[j].trim().startsWith('```')) {
        codeLines.push(rawLines[j]);
        j++;
      }
      out.push('\\begin{quote}\\small');
      out.push('\\begin{verbatim}');
      out.push(codeLines.join('\n'));
      out.push('\\end{verbatim}');
      out.push('\\end{quote}');
      i = j;
      continue;
    }

    // Standalone display math block $$ ... $$
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length >= 4) {
      closeList();
      const inner = replaceUnicodeForMath(sanitizeLatexFragment(trimmed.slice(2, -2).trim()));
      out.push(`\\[\n${inner}\n\\]`);
      continue;
    }

    // Multi-line display math block
    if (trimmed === '$$') {
      closeList();
      const mathLines: string[] = [];
      let j = i + 1;
      while (j < rawLines.length && rawLines[j].trim() !== '$$') {
        mathLines.push(rawLines[j]);
        j++;
      }
      const inner = replaceUnicodeForMath(sanitizeLatexFragment(mathLines.join('\n').trim()));
      out.push(`\\[\n${inner}\n\\]`);
      i = j;
      continue;
    }

    // Numbered list item: "1. ..."
    const numMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (numMatch) {
      if (openList === 'itemize') closeList();
      if (openList !== 'enumerate') {
        out.push('\\begin{enumerate}[label=\\textbf{\\arabic*.}, leftmargin=*, itemsep=0.25em, topsep=0.3em]');
        openList = 'enumerate';
      }
      out.push(`  \\item ${formatInlineBukMarkdown(numMatch[1])}`);
      continue;
    }

    // Bullet list item: "- ..." or "• ..."
    const bulletMatch = trimmed.match(/^[-•]\s+(.+)$/);
    if (bulletMatch) {
      if (openList === 'enumerate') closeList();
      if (openList !== 'itemize') {
        out.push('\\begin{itemize}[leftmargin=*, itemsep=0.2em, topsep=0.25em]');
        openList = 'itemize';
      }
      out.push(`  \\item ${formatInlineBukMarkdown(bulletMatch[1])}`);
      continue;
    }

    // Regular text line
    closeList();
    out.push(formatInlineBukMarkdown(trimmed));
  }

  closeList();
  return out.join('\n');
}

const DISPLAY_MATH_ENV_RE = /^\\begin\{(gather|align|equation|multline|flalign|alignat)\*?\}/;

/**
 * Returns true if `tex` contains a `\\` line break outside of any `\begin{...}...\end{...}`
 * environment. KaTeX allows top-level `\\` in display math, whereas LaTeX's `\[ ... \]`
 * silently ignores it unless wrapped in `gathered`.
 */
function hasTopLevelLineBreak(tex: string): boolean {
  let depth = 0;
  const tokenRe = /\\begin\{[^}]+\}|\\end\{[^}]+\}|\\\\/g;
  let m: RegExpExecArray | null;
  while ((m = tokenRe.exec(tex)) !== null) {
    const tok = m[0];
    if (tok.startsWith('\\begin{')) depth++;
    else if (tok.startsWith('\\end{')) depth = Math.max(0, depth - 1);
    else if (tok === '\\\\' && depth === 0) return true;
  }
  return false;
}

function formatMathQuery(mathQuery: string): string {
  const cleaned = replaceUnicodeForMath(sanitizeLatexFragment(mathQuery.trim()));
  if (!cleaned) return '';
  if (cleaned.startsWith('\\[') || cleaned.startsWith('$$') || DISPLAY_MATH_ENV_RE.test(cleaned)) {
    return cleaned;
  }
  if (hasTopLevelLineBreak(cleaned)) {
    return `\\[\n\\begin{gathered}\n${cleaned}\n\\end{gathered}\n\\]`;
  }
  return `\\[\n${cleaned}\n\\]`;
}

function formatTreeTikz(root: TreeNodeJSON | null | undefined): string {
  if (!root) return '$\\emptyset$';

  // Case 1: B-Tree (nodes with `values: number[]` and `children`)
  if (Array.isArray(root.values) && root.values.length > 0) {
    interface BLayoutNode {
      id: number;
      label: string;
      x: number;
      y: number;
      width: number;
      children: BLayoutNode[];
    }
    let nextId = 0;
    const measure = (n: TreeNodeJSON, depth: number): BLayoutNode => {
      const vals = n.values ?? [];
      const ownW = Math.max(1.0, vals.length * 0.65 + 0.4);
      const kids = (n.children ?? []).filter((c): c is TreeNodeJSON => Boolean(c)).map((c) => measure(c, depth + 1));
      const kidsW = kids.length > 0 ? kids.reduce((s, k) => s + k.width, 0) + (kids.length - 1) * 0.45 : 0;
      return {
        id: nextId++,
        label: vals.join(' \\textbar{} '),
        x: 0,
        y: -depth * 1.35,
        width: Math.max(ownW, kidsW),
        children: kids,
      };
    };
    const assignX = (n: BLayoutNode, left: number) => {
      n.x = left + n.width / 2;
      if (n.children.length === 0) return;
      const kidsTotal = n.children.reduce((s, k) => s + k.width, 0) + (n.children.length - 1) * 0.45;
      let cur = n.x - kidsTotal / 2;
      for (const k of n.children) {
        assignX(k, cur);
        cur += k.width + 0.45;
      }
    };
    const tree = measure(root, 0);
    assignX(tree, 0);
    const scale = Math.min(1, 14.5 / Math.max(1, tree.width));

    const out: string[] = [
      '\\begin{center}',
      `\\begin{tikzpicture}[scale=${scale.toFixed(3)}, transform shape, bnode/.style={rectangle, rounded corners=3pt, draw=black!80, thick, fill=white, inner sep=3.5pt, font=\\small\\bfseries}]`,
    ];
    const emit = (n: BLayoutNode) => {
      out.push(`  \\node[bnode] (b${n.id}) at (${n.x.toFixed(2)}, ${n.y.toFixed(2)}) {${n.label}};`);
      for (const k of n.children) {
        emit(k);
        out.push(`  \\draw[thick] (b${n.id}.south) -- (b${k.id}.north);`);
      }
    };
    emit(tree);
    out.push('\\end{tikzpicture}');
    out.push('\\end{center}');
    return out.join('\n');
  }

  // Case 2: Binary Tree (BST, AVL, Red-Black) — collision-free in-order layout
  interface BinNode {
    id: number;
    value: number;
    color?: 'red' | 'black';
    x: number;
    y: number;
    left: BinNode | null;
    right: BinNode | null;
  }
  let nextId = 0;
  let xSlot = 0;
  const build = (n: TreeNodeJSON | null | undefined, depth: number): BinNode | null => {
    if (!n || n.value === undefined) return null;
    const left = build(n.left, depth + 1);
    const myX = xSlot++;
    const right = build(n.right, depth + 1);
    return {
      id: nextId++,
      value: n.value,
      color: n.color,
      x: myX * 0.95,
      y: -depth * 1.2,
      left,
      right,
    };
  };
  const tree = build(root, 0);
  if (!tree) return '$\\emptyset$';

  const totalWidth = Math.max(1, (xSlot - 1) * 0.95 + 1.0);
  const scale = Math.min(1, 14.5 / totalWidth);

  const out: string[] = [
    '\\begin{center}',
    `\\begin{tikzpicture}[scale=${scale.toFixed(3)}, transform shape, ` +
      `tnode/.style={circle, draw=black!80, thick, fill=white, minimum size=0.72cm, inner sep=1pt, font=\\small\\bfseries}, ` +
      `rnode/.style={circle, draw=red!85!black, thick, fill=red!75!black, text=white, minimum size=0.72cm, inner sep=1pt, font=\\small\\bfseries}, ` +
      `knode/.style={circle, draw=black, thick, fill=black!85, text=white, minimum size=0.72cm, inner sep=1pt, font=\\small\\bfseries}]`,
  ];

  const emitNodes = (n: BinNode) => {
    const style = n.color === 'red' ? 'rnode' : n.color === 'black' ? 'knode' : 'tnode';
    out.push(`  \\node[${style}] (t${n.id}) at (${n.x.toFixed(2)}, ${n.y.toFixed(2)}) {${n.value}};`);
    if (n.left) emitNodes(n.left);
    if (n.right) emitNodes(n.right);
  };
  const emitEdges = (n: BinNode) => {
    if (n.left) {
      out.push(`  \\draw[thick] (t${n.id}) -- (t${n.left.id});`);
      emitEdges(n.left);
    }
    if (n.right) {
      out.push(`  \\draw[thick] (t${n.id}) -- (t${n.right.id});`);
      emitEdges(n.right);
    }
  };

  emitNodes(tree);
  emitEdges(tree);
  out.push('\\end{tikzpicture}');
  out.push('\\end{center}');
  return out.join('\n');
}

function formatArrayBox(arr: number[]): string {
  const cols = arr.map(() => 'c').join('|');
  const cells = arr.join(' & ');
  return `$\\begin{array}{|${cols}|}\\hline ${cells} \\\\\\hline\\end{array}$`;
}

function formatMatrixLatex(mat: number[][]): string {
  const rows = mat
    .map((r) => r.map((v) => (Number.isFinite(v) ? String(v) : '\\infty')).join(' & '))
    .join(' \\\\ ');
  return `$\\begin{pmatrix}${rows}\\end{pmatrix}$`;
}

function formatLineCodeTikz(
  lc: LineCodeJSON,
  showSignal: boolean,
  showBits: boolean,
  hideEncodingTitle = false,
): string {
  const { encoding, bits, initialLevel, levels, bipolar = false } = lc;
  // In 'identify' mode for 2-level codes, always draw a neutral initial-level stub
  // so the presence/absence of the stub does not spoil stateful vs. stateless codes.
  const hasInitialLevel =
    lc.mode === 'identify' && !bipolar ? true : (lc.hasInitialLevel ?? true);
  const nBits = bits.length;
  const bitW = 1.2; // cm per bit
  const initW = hasInitialLevel ? 0.7 : 0; // cm for initial level segment before bit 0
  const totalW = initW + nBits * bitW;

  const yHigh = 1.6;
  const yMid = 0.8;
  const yLow = 0.0;

  const levelToY = (lvl: number): number => {
    if (bipolar) {
      if (lvl > 0) return yHigh;
      if (lvl < 0) return yLow;
      return yMid;
    }
    return lvl > 0 ? yHigh : yLow;
  };

  const out: string[] = ['\\begin{center}'];
  if (!hideEncodingTitle) {
    out.push(`\\textbf{Signalverlauf (${escapeLatexText(encoding)})}\\\\[0.3em]`);
  }
  out.push('\\begin{tikzpicture}[x=1cm, y=1cm]');

  // Horizontal reference lines + y-axis labels
  const ticks = bipolar
    ? [
        { lbl: '$+1$', y: yHigh, solid: false },
        { lbl: '$0$', y: yMid, solid: true },
        { lbl: '$-1$', y: yLow, solid: false },
      ]
    : [
        { lbl: '$1$', y: yHigh, solid: false },
        { lbl: '$0$', y: yLow, solid: false },
      ];

  for (const t of ticks) {
    const style = t.solid ? 'gray!70' : 'gray!45, dashed';
    out.push(`  \\draw[${style}] (0, ${t.y}) -- (${totalW.toFixed(2)}, ${t.y});`);
    out.push(`  \\node[left, font=\\small] at (-0.1, ${t.y}) {${t.lbl}};`);
  }

  // Vertical bit boundaries + subtle half-bit guides
  for (let i = 0; i <= nBits; i++) {
    const x = initW + i * bitW;
    const style = i === 0 ? 'gray!80, thick' : 'gray!55, dashed';
    out.push(`  \\draw[${style}] (${x.toFixed(2)}, -0.25) -- (${x.toFixed(2)}, ${(yHigh + 0.25).toFixed(2)});`);
  }
  for (let i = 0; i < nBits; i++) {
    const xHalf = initW + i * bitW + bitW / 2;
    out.push(`  \\draw[gray!25, dotted] (${xHalf.toFixed(2)}, -0.15) -- (${xHalf.toFixed(2)}, ${(yHigh + 0.15).toFixed(2)});`);
  }

  // Bit labels underneath
  if (showBits) {
    for (let i = 0; i < nBits; i++) {
      const cx = initW + i * bitW + bitW / 2;
      out.push(`  \\node[font=\\small\\bfseries] at (${cx.toFixed(2)}, -0.55) {\\texttt{${bits[i]}}};`);
    }
  }

  // Signal path (initial segment when code depends on it + optional encoded waveform)
  const pts: string[] = [];
  let prevY = hasInitialLevel ? levelToY(initialLevel) : levels.length > 0 ? levelToY(levels[0]) : 0;
  if (hasInitialLevel) {
    pts.push(`(0, ${prevY.toFixed(2)})`);
    pts.push(`(${initW.toFixed(2)}, ${prevY.toFixed(2)})`);
  } else if (showSignal && levels.length > 0) {
    pts.push(`(${initW.toFixed(2)}, ${prevY.toFixed(2)})`);
  }

  if (showSignal) {
    const halfW = bitW / 2;
    for (let i = 0; i < levels.length; i++) {
      const xStart = initW + i * halfW;
      const xEnd = xStart + halfW;
      const y = levelToY(levels[i]);
      if (Math.abs(y - prevY) > 1e-6) {
        pts.push(`(${xStart.toFixed(2)}, ${y.toFixed(2)})`);
      }
      pts.push(`(${xEnd.toFixed(2)}, ${y.toFixed(2)})`);
      prevY = y;
    }
  }
  if (pts.length > 0) {
    out.push(`  \\draw[ultra thick, blue!70!black] ${pts.join(' -- ')};`);
  }

  out.push('\\end{tikzpicture}');
  out.push('\\end{center}');
  return out.join('\n');
}

function formatQamConstellationTikz(qam: QamConstellationJSON): string {
  const rInner = 1.15;
  const rOuter = 2.3;
  const out: string[] = [
    '\\begin{center}',
    '\\begin{tikzpicture}[scale=0.95]',
    `  \\draw[gray!65, dashed] (0,0) circle (${rInner}cm);`,
    `  \\draw[gray!65, dashed] (0,0) circle (${rOuter}cm);`,
    `  \\draw[thick] (-${(rOuter + 0.65).toFixed(2)}, 0) -- (${(rOuter + 0.65).toFixed(2)}, 0) node[right, font=\\small\\bfseries] {I};`,
    `  \\draw[thick] (0, -${(rOuter + 0.55).toFixed(2)}) -- (0, ${(rOuter + 0.55).toFixed(2)}) node[above, font=\\small\\bfseries] {Q};`,
  ];

  for (const pt of qam.points) {
    const rad = (pt.phaseDeg * Math.PI) / 180;
    const r = pt.amp <= qam.innerAmp ? rInner : rOuter;
    const x = r * Math.cos(rad);
    const y = r * Math.sin(rad);
    const labelPos = pt.phaseDeg === 90 || pt.phaseDeg === 270 ? 'right=3pt' : 'above=3pt';
    out.push(
      `  \\fill[black] (${x.toFixed(2)}, ${y.toFixed(2)}) circle (2.2pt) node[${labelPos}, fill=white, inner sep=1.2pt, font=\\footnotesize\\ttfamily] {${pt.bits}};`,
    );
  }

  out.push('\\end{tikzpicture}');
  out.push('\\end{center}');
  return out.join('\n');
}

function formatExamTableLatex(table: ExamTableJSON): string {
  const cols = table.headers.length;
  const colSpec = `|${Array.from({ length: cols }, () => 'c').join('|')}|`;
  const isWide = cols >= 6;
  const emptyCellWidth = isWide ? '0.72cm' : '1.05cm';
  const out: string[] = [];
  if (table.caption) {
    out.push(escapeLatexText(htmlToLatex(table.caption)));
    out.push('');
  }
  out.push('\\begin{center}');
  out.push(
    isWide
      ? '{\\small\\setlength{\\tabcolsep}{4.5pt}\\renewcommand{\\arraystretch}{1.5}'
      : '{\\renewcommand{\\arraystretch}{1.65}',
  );
  out.push(`\\begin{tabular}{${colSpec}}`);
  out.push('\\hline');
  out.push(
    table.headers.map((h) => `\\textbf{${escapeLatexText(htmlToLatex(h))}}`).join(' & ') + ' \\\\ \\hline',
  );
  for (const row of table.rows) {
    const cells = row.map((cell) => {
      if (!cell || cell.trim() === '') return `\\hspace{${emptyCellWidth}}`;
      return escapeLatexText(htmlToLatex(cell));
    });
    out.push(cells.join(' & ') + ' \\\\ \\hline');
  }
  out.push('\\end{tabular}}');
  out.push('\\end{center}');
  return out.join('\n');
}

function formatGraphTikz(graph: GraphJSON): string {
  const isBox = graph.nodeShape === 'box';
  const w = isBox ? 13.0 : 12.0; // cm
  const h = isBox ? 1.4 : 4.6; // cm
  const coords: Record<string, { x: number; y: number }> = {};

  if (graph.layout && graph.layout.length === graph.vertices.length) {
    for (const p of graph.layout) {
      coords[p.vertex] = { x: p.x * w, y: (1 - p.y) * h };
    }
  } else {
    const n = graph.vertices.length;
    graph.vertices.forEach((v, i) => {
      const angle = (2 * Math.PI * i) / Math.max(1, n) - Math.PI / 2;
      coords[v] = {
        x: w / 2 + (w / 2 - 1) * Math.cos(angle),
        y: h / 2 + (h / 2 - 0.6) * Math.sin(angle),
      };
    });
  }

  const nodeStyle = isBox
    ? 'vtx/.style={rectangle, draw=black, thick, fill=white, minimum width=2.1cm, minimum height=0.8cm, inner sep=4pt, font=\\small}'
    : 'vtx/.style={circle, draw=black, thick, fill=white, minimum size=0.82cm, inner sep=1pt, font=\\small\\bfseries}';

  const out: string[] = [
    '\\begin{center}',
    '\\begin{tikzpicture}[',
    '  every node/.style={font=\\small},',
    `  ${nodeStyle}`,
    ']',
  ];

  graph.vertices.forEach((v, idx) => {
    const c = coords[v];
    out.push(`  \\node[vtx] (v${idx}) at (${c.x.toFixed(2)}, ${c.y.toFixed(2)}) {${escapeLatexText(v)}};`);
  });

  const idxOf = new Map(graph.vertices.map((v, i) => [v, i]));
  const arrowStyle = graph.directed ? '->, >=stealth, thick' : 'thick';
  for (const e of graph.edges) {
    const u = idxOf.get(e.from);
    const v = idxOf.get(e.to);
    if (u === undefined || v === undefined) continue;
    const rawLbl = e.label !== undefined ? e.label : e.weight !== undefined ? String(e.weight) : '';
    const lblNode = rawLbl
      ? isBox
        ? ` node[midway, above=3pt, font=\\footnotesize] {${escapeLatexText(rawLbl)}}`
        : ` node[midway, fill=white, inner sep=2pt, font=\\footnotesize] {${escapeLatexText(rawLbl)}}`
      : '';
    out.push(`  \\draw[${arrowStyle}] (v${u}) --${lblNode} (v${v});`);
  }

  out.push('\\end{tikzpicture}');
  out.push('\\end{center}');
  return out.join('\n');
}

export function buildExamLatexDocument(payload: PdfExportPayload): string {
  const { items, moduleLabel, durationMin, includeSolutions } = payload;
  const totalPoints = items.reduce((sum, item) => sum + (Number(item.maxPoints) || 0), 0);
  const dateStr = new Date().toLocaleDateString('de-DE');
  const safeModule = escapeLatexText(moduleLabel);

  const lines: string[] = [
    '\\documentclass[11pt,a4paper]{article}',
    '\\usepackage[utf8]{inputenc}',
    '\\usepackage[T1]{fontenc}',
    '\\usepackage[ngerman]{babel}',
    '\\usepackage{lmodern}',
    '\\usepackage{amsmath,amssymb,amsthm}',
    '\\usepackage[margin=2.2cm, top=2.6cm, bottom=2.4cm]{geometry}',
    '\\usepackage{enumitem}',
    '\\usepackage{fancyhdr}',
    '\\usepackage{array}',
    '\\usepackage{needspace}',
    '\\usepackage{tikz}',
    '',
    '\\setlength{\\parindent}{0pt}',
    '\\setlength{\\parskip}{0.45em}',
    '\\pagestyle{fancy}',
    '\\fancyhf{}',
    `\\lhead{\\small ${safeModule}\\\\Probeklausur (${dateStr})}`,
    `\\rhead{\\small Dauer: ${durationMin}\\,Min. \\textbar{} ${totalPoints}\\,Punkte}`,
    `\\cfoot{\\small ${safeModule} --- Seite \\thepage}`,
    '\\renewcommand{\\headrulewidth}{0.4pt}',
    '\\renewcommand{\\footrulewidth}{0.4pt}',
    '\\setlength{\\headheight}{26pt}',
    '',
    '\\begin{document}',
    '',
    '\\begin{center}',
    `  {\\Large \\textbf{${includeSolutions ? 'Probeklausur mit Musterl\\"osungen' : 'Probeklausur'} -- ${safeModule}}}\\\\[0.35em]`,
    `  {\\small Bearbeitungszeit: ${durationMin}\\,Minuten \\quad\\textbar\\quad Gesamtpunktzahl: ${totalPoints}\\,Punkte}`,
    '\\end{center}',
    '\\vspace{0.3cm}',
    '',
  ];

  items.forEach((item, idx) => {
    const task = item.task;
    const rawTitle = task?.examTitle || TASK_EXAM_TITLES[item.taskTypeId] || item.category;
    const safeTitle = escapeLatexText(rawTitle);

    lines.push(
      `\\Needspace{10\\baselineskip}\\vspace{0.25cm}\\noindent{\\large\\textbf{Aufgabe ${idx + 1}\\quad ${safeTitle}}} \\hfill {\\small\\textbf{(${item.maxPoints}\\,Punkte)}}\\\\[-0.15em]{\\color{black!30}\\rule{\\linewidth}{0.5pt}}\\par\\medskip`,
    );

    if (!task) {
      lines.push('Aufgabendaten wurden nicht geladen.');
      lines.push('');
      return;
    }

    const isBukProof = Boolean(task.proofTask);

    if (task.prompt) {
      lines.push(isBukProof ? formatBukMarkdownToLatex(task.prompt) : escapeLatexText(htmlToLatex(task.prompt)));
      lines.push('');
    }

    if (task.proofTask?.problemBoxes && task.proofTask.problemBoxes.length > 0) {
      for (const box of task.proofTask.problemBoxes) {
        lines.push('\\begin{center}');
        lines.push('\\fbox{\\begin{minipage}{0.94\\linewidth}\\vspace{0.15em}');
        lines.push(`{\\textbf{${formatInlineBukMarkdown(box.name)}}}\\\\[0.25em]`);
        lines.push(`\\textbf{Eingabe:} ${formatInlineBukMarkdown(box.input)}\\\\[0.15em]`);
        lines.push(`\\textbf{Frage:} ${formatInlineBukMarkdown(box.question)}`);
        if (box.note) {
          lines.push(`\\\\[0.2em]{\\small\\textit{${formatInlineBukMarkdown(box.note)}}}`);
        }
        lines.push('\\vspace{0.15em}\\end{minipage}}');
        lines.push('\\end{center}');
        lines.push('');
      }
    }

    if (task.proofTask?.codeBlock) {
      const codeLines = task.proofTask.codeBlock.split('\n').length;
      lines.push(`\\Needspace{${Math.min(codeLines + 3, 26)}\\baselineskip}`);
      lines.push('\\begin{quote}\\small');
      lines.push('\\begin{verbatim}');
      lines.push(task.proofTask.codeBlock);
      lines.push('\\end{verbatim}');
      lines.push('\\end{quote}');
      lines.push('');
    }

    if (task.qamConstellation) {
      lines.push(formatQamConstellationTikz(task.qamConstellation));
      lines.push('');
    }

    if (task.graph) {
      lines.push(formatGraphTikz(task.graph));
      lines.push('');
    }

    if (task.mathQuery && task.mathQuery.trim().length > 0) {
      lines.push(formatMathQuery(task.mathQuery));
      lines.push('');
    }

    if (task.lineCode) {
      const showSig = Boolean(task.lineCode.showInQuestion);
      const showBits =
        task.lineCode.showBitsInQuestion !== undefined ? task.lineCode.showBitsInQuestion : !showSig;
      const hideTitle = task.lineCode.mode === 'identify';
      lines.push(formatLineCodeTikz(task.lineCode, showSig, showBits, hideTitle));
      lines.push('');
    }

    if (task.tree) {
      lines.push('\\textbf{Ausgangsbaum:}');
      lines.push(formatTreeTikz(task.tree));
      lines.push('');
    }

    if (task.examTable) {
      lines.push(formatExamTableLatex(task.examTable));
      lines.push('');
    }

    // Render multi-part step tasks as real exam subtasks a), b), c) instead of web bullet lists
    if (task.steps && task.steps.length > 0) {
      const itemSep = includeSolutions ? '0.25cm' : '0.9cm';
      lines.push(`\\begin{enumerate}[label=\\textbf{\\alph*)}, leftmargin=*, itemsep=${itemSep}]`);
      for (const st of task.steps) {
        lines.push(`  \\item ${escapeLatexText(htmlToLatex(stripStepPrefix(st.instruction)))}`);
      }
      lines.push('\\end{enumerate}');
      lines.push('');
    } else if (task.taskList && task.taskList.length > 0) {
      // Only show taskList for non-stepwise tasks (e.g. operation lists for trees)
      lines.push('\\begin{itemize}[leftmargin=*, itemsep=0.2em]');
      for (const entry of task.taskList) {
        lines.push(`  \\item ${escapeLatexText(htmlToLatex(entry))}`);
      }
      lines.push('\\end{itemize}');
      lines.push('');
    }

    if (task.choices && task.choices.length > 0) {
      lines.push('\\begin{enumerate}[label=\\textbf{\\alph*)}, leftmargin=*]');
      for (const c of task.choices) {
        if (c.caption) {
          lines.push(`  \\item ${escapeLatexText(htmlToLatex(c.caption))}`);
        } else if (c.tree) {
          lines.push(`  \\item\n${formatTreeTikz(c.tree)}`);
        }
      }
      lines.push('\\end{enumerate}');
      lines.push('');
    }

    // Inline solution directly underneath each task when includeSolutions is true
    if (includeSolutions) {
      lines.push('\\vspace{0.2cm}');
      lines.push('\\noindent{\\color{blue!40!black!25}\\rule{\\linewidth}{0.35pt}}\\par\\smallskip');
      lines.push(`{\\bfseries\\color{blue!65!black} L\\"osung zu Aufgabe ${idx + 1}:}\\par\\smallskip`);

      if (task.answer && task.answer.trim().length > 0 && task.lineCode?.mode !== 'encode') {
        const ans = replaceUnicodeForMath(sanitizeLatexFragment(task.answer.trim()));
        const isPlainTextAns = task.lineCode?.mode === 'identify' || /^[A-Za-zÄÖÜäöüß\s.-]+$/.test(task.answer.trim());
        lines.push(
          isPlainTextAns
            ? `\\textbf{Ergebnis:} ${escapeLatexText(task.answer.trim())}`
            : `\\textbf{Ergebnis:} $${ans}$`,
        );
        lines.push('');
      }

      if (task.lineCode) {
        lines.push(formatLineCodeTikz(task.lineCode, true, true, false));
        lines.push('');
      }

      if (task.steps && task.steps.length > 0) {
        lines.push('\\begin{enumerate}[label=\\textbf{\\alph*)}, leftmargin=*, itemsep=0.25em]');
        for (const st of task.steps) {
          const instr = escapeLatexText(htmlToLatex(stripStepPrefix(st.instruction)));
          const note = st.annotation ? ` \\textit{(${escapeLatexText(htmlToLatex(st.annotation))})}` : '';
          if (st.tree) {
            lines.push(`  \\item ${instr}${note}\n${formatTreeTikz(st.tree)}`);
          } else if (st.array) {
            lines.push(`  \\item ${instr} -- ${formatArrayBox(st.array)}${note}`);
          } else if (st.matrix) {
            lines.push(`  \\item ${instr} -- ${formatMatrixLatex(st.matrix)}${note}`);
          } else if (st.answer) {
            lines.push(`  \\item \\textbf{${escapeLatexText(htmlToLatex(st.answer))}}${note}`);
          } else {
            lines.push(`  \\item ${instr}${note}`);
          }
        }
        lines.push('\\end{enumerate}');
        lines.push('');
      }

      if (task.explanation && task.explanation.length > 0) {
        for (const step of task.explanation) {
          lines.push(isBukProof ? formatBukMarkdownToLatex(step) : escapeLatexText(htmlToLatex(step)));
          lines.push('');
        }
      }

      if (task.proofTask?.solutionCodeBlock) {
        lines.push('\\begin{quote}\\small');
        lines.push('\\begin{verbatim}');
        lines.push(task.proofTask.solutionCodeBlock);
        lines.push('\\end{verbatim}');
        lines.push('\\end{quote}');
        lines.push('');
      }

      if (task.proofTask?.solutionTable) {
        lines.push(
          formatExamTableLatex({
            headers: task.proofTask.solutionTable.headers,
            rows: task.proofTask.solutionTable.rows,
          }),
        );
        lines.push('');
      }

      lines.push('\\vspace{0.75cm}');
      lines.push('');
    } else {
      lines.push('\\vspace{1.2cm}');
      lines.push('');
    }
  });

  lines.push('\\end{document}');
  lines.push('');
  return lines.join('\n');
}

/**
 * Compiles the generated LaTeX document to a real PDF buffer using `pdflatex`
 * in an isolated temporary directory with `-no-shell-escape`.
 */
export async function compileExamToPdf(payload: PdfExportPayload): Promise<Buffer> {
  const texSource = buildExamLatexDocument(payload);
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'exam-latex-pdf-'));
  const texFile = path.join(tmpDir, 'exam.tex');
  const pdfFile = path.join(tmpDir, 'exam.pdf');

  try {
    await fs.writeFile(texFile, texSource, 'utf-8');

    await execFileAsync(
      'pdflatex',
      ['-no-shell-escape', '-interaction=nonstopmode', '-halt-on-error', '-output-directory', tmpDir, texFile],
      { timeout: 20000, maxBuffer: 5 * 1024 * 1024 },
    );

    const pdfBuffer = await fs.readFile(pdfFile);
    return pdfBuffer;
  } catch (err: any) {
    const logPath = path.join(tmpDir, 'exam.log');
    const logTail = await fs
      .readFile(logPath, 'utf-8')
      .then((content) => content.slice(-1500))
      .catch(() => '');
    console.error('pdflatex compilation failed:', err.message, '\n--- exam.log tail ---\n', logTail);
    throw new Error('LaTeX-PDF konnte nicht kompiliert werden. Stelle sicher, dass pdflatex verfügbar ist.');
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}
