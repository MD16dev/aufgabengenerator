import { API_BASE } from '../config';
import type { TaskData } from '../types';

export interface ExportExamPlanItem {
  taskTypeId: string;
  category: string;
  workloadMin: number;
  autoGraded: boolean;
  maxPoints: number;
}

export async function downloadExamLatexPdf(params: {
  moduleId: string;
  durationMin: number;
  plan: ExportExamPlanItem[];
  getTask: (index: number, taskTypeId: string) => TaskData | undefined;
  includeSolutions: boolean;
}): Promise<void> {
  const { moduleId, durationMin, plan, getTask, includeSolutions } = params;
  const token = localStorage.getItem('auth_token');

  const items = plan.map((item, idx) => ({
    taskTypeId: item.taskTypeId,
    category: item.category,
    maxPoints: item.maxPoints,
    task: getTask(idx, item.taskTypeId),
  }));

  const response = await fetch(`${API_BASE}/api/exam/export-pdf`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      moduleId,
      durationMin,
      includeSolutions,
      items,
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || 'LaTeX-PDF konnte nicht erstellt werden.');
  }

  const blob = await response.blob();
  const dateSlug = new Date().toISOString().slice(0, 10);
  const suffix = includeSolutions ? '-mit-loesungen' : '';
  const filename = `pruefung-${moduleId}-${dateSlug}${suffix}.pdf`;

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
