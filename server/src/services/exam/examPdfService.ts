import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { TaskData, TreeNodeJSON, GraphJSON, LineCodeJSON } from '../math/types';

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
    .replace(/…/g, '\\dots ');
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
        .replace(/&/g, '\\&')
        .replace(/%/g, '\\%')
        .replace(/#/g, '\\#')
        .replace(/_/g, '\\_')
        .replace(/\^/g, '\\textasciicircum{}')
        .replace(/\$/g, '\\$');
      return replaceUnicodeForText(escaped);
    })
    .join('');
}

const DISPLAY_MATH_ENV_RE = /^\\begin\{(gather|align|equation|multline|flalign|alignat)\*?\}/;

function formatMathQuery(mathQuery: string): string {
  const cleaned = replaceUnicodeForMath(sanitizeLatexFragment(mathQuery.trim()));
  if (!cleaned) return '';
  if (cleaned.startsWith('\\[') || cleaned.startsWith('$$') || DISPLAY_MATH_ENV_RE.test(cleaned)) {
    return cleaned;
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

function formatLineCodeTikz(lc: LineCodeJSON, showSignal: boolean, showBits: boolean): string {
  const { encoding, bits, initialLevel, levels, bipolar = false } = lc;
  const nBits = bits.length;
  const bitW = 1.2; // cm per bit
  const initW = 0.7; // cm for initial level segment before bit 0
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

  const out: string[] = [
    '\\begin{center}',
    `\\textbf{Signalverlauf (${escapeLatexText(encoding)})}\\\\[0.3em]`,
    '\\begin{tikzpicture}[x=1cm, y=1cm]',
  ];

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

  // Signal path (initial segment + optional encoded waveform)
  const pts: string[] = [];
  let prevY = levelToY(initialLevel);
  pts.push(`(0, ${prevY.toFixed(2)})`);
  pts.push(`(${initW.toFixed(2)}, ${prevY.toFixed(2)})`);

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
  out.push(`  \\draw[ultra thick, blue!70!black] ${pts.join(' -- ')};`);

  out.push('\\end{tikzpicture}');
  out.push('\\end{center}');
  return out.join('\n');
}

function formatGraphTikz(graph: GraphJSON): string {
  const w = 11.5; // cm
  const h = 4.6; // cm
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

  const out: string[] = [
    '\\begin{center}',
    '\\begin{tikzpicture}[',
    '  every node/.style={font=\\small},',
    '  vtx/.style={circle, draw=black!80, thick, fill=white, minimum size=0.8cm, inner sep=1pt, font=\\small\\bfseries}',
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
      ? ` node[midway, fill=white, inner sep=1.5pt, font=\\scriptsize\\bfseries] {${escapeLatexText(rawLbl)}}`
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
    '\\usepackage{amsmath,amssymb,amsthm}',
    '\\usepackage[margin=2.2cm]{geometry}',
    '\\usepackage{enumitem}',
    '\\usepackage{fancyhdr}',
    '\\usepackage{tikz}',
    '',
    '\\pagestyle{fancy}',
    '\\fancyhf{}',
    `\\lhead{Probeklausur: ${safeModule}}`,
    `\\rhead{Dauer: ${durationMin}\\,Min. \\textbar{} ${totalPoints}\\,Punkte}`,
    '\\cfoot{\\thepage}',
    '\\setlength{\\headheight}{14pt}',
    '',
    '\\begin{document}',
    '',
    '\\begin{center}',
    `  {\\LARGE \\textbf{Probeklausur -- ${safeModule}}}\\\\[0.45em]`,
    `  {\\normalsize Bearbeitungszeit: ${durationMin}\\,Minuten \\quad\\textbar\\quad Gesamtpunktzahl: ${totalPoints}\\,Punkte \\quad\\textbar\\quad Datum: ${dateStr}}`,
    '\\end{center}',
    '\\vspace{0.35cm}',
    '\\hrule',
    '\\vspace{0.55cm}',
    '',
  ];

  items.forEach((item, idx) => {
    const task = item.task;
    lines.push(
      `\\section*{Aufgabe ${idx + 1}: ${escapeLatexText(item.category)} \\hfill \\normalfont\\normalsize(${item.maxPoints}\\,Punkte)}`,
    );

    if (!task) {
      lines.push('Aufgabendaten wurden nicht geladen.');
      lines.push('');
      return;
    }

    if (task.prompt) {
      lines.push(escapeLatexText(htmlToLatex(task.prompt)));
      lines.push('');
    }

    if (task.mathQuery && task.mathQuery.trim().length > 0) {
      lines.push(formatMathQuery(task.mathQuery));
      lines.push('');
    }

    if (task.taskList && task.taskList.length > 0) {
      lines.push('\\begin{itemize}[leftmargin=*]');
      for (const entry of task.taskList) {
        lines.push(`  \\item ${escapeLatexText(htmlToLatex(entry))}`);
      }
      lines.push('\\end{itemize}');
      lines.push('');
    }

    if (task.graph) {
      lines.push(formatGraphTikz(task.graph));
      lines.push('');
    }

    if (task.lineCode) {
      const showSig = Boolean(task.lineCode.showInQuestion);
      const showBits = !showSig;
      lines.push(formatLineCodeTikz(task.lineCode, showSig, showBits));
      lines.push('');
    }

    if (task.tree) {
      lines.push('\\textbf{Ausgangsbaum:}');
      lines.push(formatTreeTikz(task.tree));
      lines.push('');
    }

    if (task.choices && task.choices.length > 0) {
      lines.push('\\begin{enumerate}[label=\\alph*)]');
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

    lines.push('\\vspace{0.5cm}');
    lines.push('');
  });

  if (includeSolutions) {
    lines.push('\\newpage');
    lines.push('\\begin{center}');
    lines.push(`  {\\LARGE \\textbf{Musterl\\"osungen -- ${safeModule}}}`);
    lines.push('\\end{center}');
    lines.push('\\vspace{0.35cm}');
    lines.push('\\hrule');
    lines.push('\\vspace{0.5cm}');
    lines.push('');

    items.forEach((item, idx) => {
      const task = item.task;
      if (!task) return;

      lines.push(`\\subsection*{L\\"osung zu Aufgabe ${idx + 1}: ${escapeLatexText(item.category)}}`);

      if (task.answer && task.answer.trim().length > 0) {
        const ans = replaceUnicodeForMath(sanitizeLatexFragment(task.answer.trim()));
        lines.push(`\\textbf{Endergebnis:} $${ans}$`);
        lines.push('');
      }

      if (task.lineCode) {
        lines.push(formatLineCodeTikz(task.lineCode, true, true));
        lines.push('');
      }

      if (task.explanation && task.explanation.length > 0) {
        lines.push('\\begin{enumerate}[leftmargin=*]');
        for (const step of task.explanation) {
          lines.push(`  \\item ${escapeLatexText(htmlToLatex(step))}`);
        }
        lines.push('\\end{enumerate}');
        lines.push('');
      }

      if (task.steps && task.steps.length > 0) {
        lines.push('\\begin{enumerate}[leftmargin=*]');
        for (const st of task.steps) {
          const instr = escapeLatexText(htmlToLatex(st.instruction));
          const note = st.annotation ? ` \\textit{(${escapeLatexText(htmlToLatex(st.annotation))})}` : '';
          if (st.tree) {
            lines.push(`  \\item ${instr}${note}\n${formatTreeTikz(st.tree)}`);
          } else if (st.array) {
            lines.push(`  \\item ${instr} -- ${formatArrayBox(st.array)}${note}`);
          } else if (st.matrix) {
            lines.push(`  \\item ${instr} -- ${formatMatrixLatex(st.matrix)}${note}`);
          } else if (st.answer) {
            lines.push(`  \\item ${instr} -- ${escapeLatexText(htmlToLatex(st.answer))}${note}`);
          } else {
            lines.push(`  \\item ${instr}${note}`);
          }
        }
        lines.push('\\end{enumerate}');
        lines.push('');
      }
    });
  }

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
