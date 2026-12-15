import React, { useState, useEffect } from 'react';
import { X, Github, RefreshCw, AlertCircle } from 'lucide-react';

interface FeedbackItem {
  id: string;
  category: 'BUG' | 'FEEDBACK';
  message: string;
  email: string | null;
  userId: string | null;
  createdAt: string;
}

interface GitHubIssueModalProps {
  feedback: FeedbackItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (feedbackId: string, title: string, body: string) => Promise<void>;
}

const MAX_ISSUE_TITLE_LENGTH = 150;
const MAX_ISSUE_BODY_LENGTH = 2000;

function buildDefaultTitle(category: string, message: string): string {
  const preview = message.substring(0, 50);
  const suffix = message.length > 50 ? '...' : '';
  return `[${category}] ${preview}${suffix}`;
}

function buildDefaultBody(feedback: FeedbackItem): string {
  const label = feedback.category === 'BUG' ? 'Bug-Report' : 'Feedback';
  return `### ${label}\n\n${feedback.message}\n\n---\n* **Erstellt am:** ${new Date(feedback.createdAt).toLocaleString('de-DE')}\n* **Gesendet über:** AufgabenGenerator App`;
}

export const GitHubIssueModal: React.FC<GitHubIssueModalProps> = ({
  feedback,
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (feedback && isOpen) {
      setTitle(buildDefaultTitle(feedback.category, feedback.message));
      setBody(buildDefaultBody(feedback));
      setError(null);
    }
  }, [feedback, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !feedback) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 3) {
      setError('Der Titel muss mindestens 3 Zeichen lang sein.');
      return;
    }
    if (title.trim().length > MAX_ISSUE_TITLE_LENGTH) {
      setError(`Der Titel darf maximal ${MAX_ISSUE_TITLE_LENGTH} Zeichen lang sein.`);
      return;
    }
    if (body.trim().length < 5) {
      setError('Die Beschreibung muss mindestens 5 Zeichen lang sein.');
      return;
    }
    if (body.trim().length > MAX_ISSUE_BODY_LENGTH) {
      setError(`Die Beschreibung darf maximal ${MAX_ISSUE_BODY_LENGTH} Zeichen lang sein.`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSubmit(feedback.id, title.trim(), body.trim());
      onClose();
    } catch (err: any) {
      setError(err.message || 'GitHub Issue konnte nicht erstellt werden.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg glass-panel rounded-2xl p-6 sm:p-7 animate-scaleIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gh-issue-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-theme-card text-theme-muted hover:text-theme-primary transition-colors cursor-pointer"
          aria-label="Schließen"
        >
          <X className="w-4 h-4" />
        </button>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <h3 id="gh-issue-modal-title" className="text-lg font-bold font-display text-theme-primary flex items-center gap-2">
              <Github className="w-5 h-5" />
              GitHub Issue erstellen
            </h3>
            <p className="text-theme-muted text-xs mt-0.5">
              Passe Titel und Beschreibung an, bevor das Issue angelegt wird.
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="issue-title" className="block text-xs font-medium text-theme-secondary">
                Titel <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-[11px] font-medium tabular-nums ${
                  title.length >= MAX_ISSUE_TITLE_LENGTH ? 'text-rose-500' : 'text-theme-muted'
                }`}
              >
                {title.length} / {MAX_ISSUE_TITLE_LENGTH}
              </span>
            </div>
            <input
              id="issue-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_ISSUE_TITLE_LENGTH}
              className="w-full px-3 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary text-sm focus:border-violet-500 transition-colors"
              required
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label htmlFor="issue-body" className="block text-xs font-medium text-theme-secondary">
                Beschreibung <span className="text-rose-500">*</span>
              </label>
              <span
                className={`text-[11px] font-medium tabular-nums ${
                  body.length >= MAX_ISSUE_BODY_LENGTH
                    ? 'text-rose-500'
                    : body.length >= MAX_ISSUE_BODY_LENGTH * 0.9
                      ? 'text-amber-500'
                      : 'text-theme-muted'
                }`}
              >
                {body.length} / {MAX_ISSUE_BODY_LENGTH}
              </span>
            </div>
            <textarea
              id="issue-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={MAX_ISSUE_BODY_LENGTH}
              rows={9}
              className="w-full px-3 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary text-xs font-mono leading-relaxed focus:border-violet-500 transition-colors"
              required
            />
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 py-2.5 px-4 rounded-xl font-semibold text-sm surface-card text-theme-secondary hover:text-theme-primary cursor-pointer disabled:opacity-50"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 px-4 rounded-xl font-semibold text-sm text-white bg-violet-600 hover:bg-violet-500 transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Wird erstellt...
                </>
              ) : (
                <>
                  <Github className="w-4 h-4" />
                  Issue erstellen
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GitHubIssueModal;
