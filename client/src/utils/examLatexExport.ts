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

  // Open tab synchronously before any await so browser popup blockers don't block it.
  const pdfWindow = window.open('', '_blank');
  if (pdfWindow) {
    pdfWindow.document.title = 'PDF wird erstellt...';
    pdfWindow.document.body.innerHTML =
      '<p style="font-family:system-ui,sans-serif;padding:2rem;color:#475569;">LaTeX-PDF wird kompiliert…</p>';
  }

  // Ensure every task in the plan has loaded TaskData (fetch any unvisited ones on demand)
  const items = await Promise.all(
    plan.map(async (item, idx) => {
      let task = getTask(idx, item.taskTypeId);
      if (!task) {
        try {
          const taskRes = await fetch(`${API_BASE}/api/tasks/${item.taskTypeId}`);
          if (taskRes.ok) {
            task = await taskRes.json();
          }
        } catch {
          // Leave undefined; server will handle gracefully
        }
      }
      return {
        taskTypeId: item.taskTypeId,
        category: item.category,
        maxPoints: item.maxPoints,
        task,
      };
    }),
  );

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/exam/export-pdf`, {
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
  } catch (err) {
    pdfWindow?.close();
    throw err;
  }

  if (!response.ok) {
    pdfWindow?.close();
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || 'LaTeX-PDF konnte nicht erstellt werden.');
  }

  const rawBlob = await response.blob();
  const pdfBlob = new Blob([rawBlob], { type: 'application/pdf' });
  const url = URL.createObjectURL(pdfBlob);

  if (pdfWindow && !pdfWindow.closed) {
    pdfWindow.location.href = url;
  } else {
    // Fallback if popup was blocked: open in new tab without `download` attribute
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Keep the blob URL alive briefly so the browser's PDF viewer can load it cleanly.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
