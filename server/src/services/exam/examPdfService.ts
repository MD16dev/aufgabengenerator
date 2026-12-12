import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import type { TaskData, TreeNodeJSON, GraphJSON } from '../math/types';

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
  [/𝔽/g, '$\\mathbb{F}$'],
  [/φ/g, '$\\varphi$'],
  [/λ/g, '$\\lambda$'],
  [/α/g, '$\\alpha$'],
  [/β/g, '$\\beta$'],
  [/γ/g, '$\\gamma$'],
  [/Δ/g, '$\\Delta$'],
  [/Σ/g, '$\\Sigma$'],
  [/π/g, '$\\pi$'],
  [/²/g, '$^2$'],
  [/³/g, '$^3$'],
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
    .replace(/𝔽/g, '\\mathbb{F}')
    .replace(/φ/g, '\\varphi ')
    .replace(/λ/g, '\\lambda ')
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/γ/g, '\\gamma ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/Σ/g, '\\Sigma ')
    .replace(/π/g, '\\pi ')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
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
    .replace(/<br\s*\/?>/gi, ' \\\\\n')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function escapeLatexText(text: string): string {
  const parts = text.split(/(\$[^$]+\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith('$') && part.endsWith('$')) {
        return replaceUnicodeForMath(sanitizeLatexFragment(part));
      }
      const escaped = part
        .replace(/&/g, '\\&')
        .replace(/%/g, '\\%')
        .replace(/#/g, '\\#')
        .replace(/_/g, '\\_');
      return replaceUnicodeForText(escaped);
    })
    .join('');
}

function formatMathQuery(mathQuery: string): string {
  const cleaned = replaceUnicodeForMath(sanitizeLatexFragment(mathQuery.trim()));
  if (!cleaned) return '';
  if (cleaned.startsWith('\\[') || cleaned.startsWith('$$')) {
    return cleaned;
  }
  return `\\[\n${cleaned}\n\\]`;
}

function formatTreeSummary(node: TreeNodeJSON | null | undefined): string {
  if (!node) return '\\emptyset';
  if (Array.isArray(node.values) && node.values.length > 0) {
    const keys = `[${node.values.join(', ')}]`;
    if (!node.children || node.children.every((c) => !c)) return keys;
    const kids = node.children.map((c) => formatTreeSummary(c)).join(', ');
    return `${keys}(${kids})`;
  }
  const val = node.color ? `${node.value}(${node.color === 'red' ? 'R' : 'S'})` : `${node.value}`;
  if (!node.left && !node.right) return val;
  return `${val}(${formatTreeSummary(node.left)}, ${formatTreeSummary(node.right)})`;
}

function formatGraphSummary(graph: GraphJSON): string {
  const arrow = graph.directed ? ' \\to ' : ' - ';
  const edgeList = graph.edges
    .map((e) => {
      const base = `${e.from}${arrow}${e.to}`;
      return e.weight !== undefined ? `(${base},\\, w=${e.weight})` : `(${base})`;
    })
    .join(',\\; ');
  return [
    `\\textbf{Knotenmenge:} $V = \\{${graph.vertices.join(', ')}\\}$`,
    '',
    `\\textbf{Kanten (${graph.directed ? 'gerichtet' : 'ungerichtet'}):} $E = \\{${edgeList}\\}$`,
  ].join('\n');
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
      lines.push(formatGraphSummary(task.graph));
      lines.push('');
    }

    if (task.tree) {
      lines.push(`\\textbf{Ausgangsbaum:} $${formatTreeSummary(task.tree)}$`);
      lines.push('');
    }

    if (task.choices && task.choices.length > 0) {
      lines.push('\\begin{enumerate}[label=\\alph*)]');
      for (const c of task.choices) {
        if (c.caption) {
          lines.push(`  \\item ${escapeLatexText(htmlToLatex(c.caption))}`);
        } else if (c.tree) {
          lines.push(`  \\item $${formatTreeSummary(c.tree)}$`);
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
          const detail = st.answer
            ? ` -- ${escapeLatexText(htmlToLatex(st.answer))}`
            : st.array
            ? ` -- $[${st.array.join(', ')}]$`
            : st.tree
            ? ` -- $${formatTreeSummary(st.tree)}$`
            : '';
          lines.push(`  \\item ${escapeLatexText(htmlToLatex(st.instruction))}${detail}`);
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
