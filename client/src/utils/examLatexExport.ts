import type { TaskData, TreeNodeJSON, GraphJSON } from '../types';

export interface ExportExamPlanItem {
  taskTypeId: string;
  category: string;
  workloadMin: number;
  autoGraded: boolean;
  maxPoints: number;
}

function htmlToLatex(input: string): string {
  return input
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
  // Preserve inline $...$ math segments verbatim while escaping plain text around them.
  const parts = text.split(/(\$[^$]+\$)/g);
  return parts
    .map((part) => {
      if (part.startsWith('$') && part.endsWith('$')) return part;
      return part
        .replace(/&/g, '\\&')
        .replace(/%/g, '\\%')
        .replace(/#/g, '\\#')
        .replace(/_/g, '\\_');
    })
    .join('');
}

function formatMathQuery(mathQuery: string): string {
  const trimmed = mathQuery.trim();
  if (!trimmed) return '';
  // If the string already contains explicit LaTeX math delimiters or \text prose, emit cleanly.
  if (trimmed.startsWith('\\[') || trimmed.startsWith('$$')) {
    return trimmed;
  }
  return `\\[\n${trimmed}\n\\]`;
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

export function buildExamLatex(params: {
  plan: ExportExamPlanItem[];
  moduleLabel: string;
  durationMin: number;
  getTask: (index: number, taskTypeId: string) => TaskData | undefined;
  includeSolutions: boolean;
}): string {
  const { plan, moduleLabel, durationMin, getTask, includeSolutions } = params;
  const totalPoints = plan.reduce((sum, item) => sum + item.maxPoints, 0);
  const dateStr = new Date().toLocaleDateString('de-DE');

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
    `\\lhead{Probeklausur: ${escapeLatexText(moduleLabel)}}`,
    `\\rhead{Dauer: ${durationMin}\\,Min. \\textbar{} ${totalPoints}\\,Punkte}`,
    '\\cfoot{\\thepage}',
    '',
    '\\begin{document}',
    '',
    '\\begin{center}',
    `  {\\LARGE \\textbf{Probeklausur -- ${escapeLatexText(moduleLabel)}}}\\\\[0.4em]`,
    `  {\\normalsize Bearbeitungszeit: ${durationMin}\\,Minuten \\quad|\\quad Gesamtpunktzahl: ${totalPoints}\\,Punkte \\quad|\\quad Datum: ${dateStr}}`,
    '\\end{center}',
    '\\vspace{0.5cm}',
    '\\hrule',
    '\\vspace{0.6cm}',
    '',
  ];

  // ---- Tasks Section ----
  plan.forEach((item, idx) => {
    const task = getTask(idx, item.taskTypeId);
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

    lines.push('\\vspace{0.6cm}');
    lines.push('');
  });

  // ---- Optional Solutions Appendix ----
  if (includeSolutions) {
    lines.push('\\newpage');
    lines.push('\\begin{center}');
    lines.push(`  {\\LARGE \\textbf{Musterl\\"osungen -- ${escapeLatexText(moduleLabel)}}}`);
    lines.push('\\end{center}');
    lines.push('\\vspace{0.4cm}');
    lines.push('\\hrule');
    lines.push('\\vspace{0.5cm}');
    lines.push('');

    plan.forEach((item, idx) => {
      const task = getTask(idx, item.taskTypeId);
      if (!task) return;

      lines.push(`\\subsection*{L\\"osung zu Aufgabe ${idx + 1}: ${escapeLatexText(item.category)}}`);

      if (task.answer && task.answer.trim().length > 0) {
        lines.push(`\\textbf{Endergebnis:} $${task.answer.trim()}$`);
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

export function downloadLatexFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/x-tex;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
