import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, AlertCircle, MessageSquare, AlertTriangle, RefreshCw } from 'lucide-react';
import { API_BASE } from '../config';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: { username: string } | null;
}

const MAX_MESSAGE_LENGTH = 1000;
const MAX_EMAIL_LENGTH = 254;

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, currentUser }) => {
  const [category, setCategory] = useState<'BUG' | 'FEEDBACK'>('BUG');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) {
      setError('Die Nachricht muss mindestens 5 Zeichen lang sein.');
      return;
    }
    if (message.trim().length > MAX_MESSAGE_LENGTH) {
      setError(`Die Nachricht darf maximal ${MAX_MESSAGE_LENGTH} Zeichen lang sein.`);
      return;
    }
    if (email.trim().length > MAX_EMAIL_LENGTH) {
      setError(`Die E-Mail-Adresse darf maximal ${MAX_EMAIL_LENGTH} Zeichen lang sein.`);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('auth_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_BASE}/api/feedback`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          category,
          message,
          email: email.trim() || undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Fehler beim Senden des Feedbacks.');
      }

      setSuccess(true);
      setTimeout(() => {
        setMessage('');
        setEmail('');
        setCategory('BUG');
        setSuccess(false);
        onClose();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Verbindung zum Server fehlgeschlagen.');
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
        className="relative w-full max-w-md glass-panel rounded-2xl p-6 sm:p-7 animate-scaleIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-modal-title"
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

        {success ? (
          <div className="flex flex-col items-center justify-center py-8 text-center animate-fadeIn">
            <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-3">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold font-display text-theme-primary mb-1">Vielen Dank!</h3>
            <p className="text-theme-muted text-sm max-w-xs leading-relaxed">
              Dein Beitrag wurde gespeichert und erscheint im Admin-Panel.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <h3 id="feedback-modal-title" className="text-lg font-bold font-display text-theme-primary">
                Feedback &amp; Bug-Report
              </h3>
              <p className="text-theme-muted text-xs mt-0.5">
                Melde Fehler oder schlage neue Aufgabentypen vor.
              </p>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-theme-secondary mb-1.5">
                Kategorie
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCategory('BUG')}
                  className={`py-2.5 px-3 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    category === 'BUG'
                      ? 'bg-rose-500/10 border-rose-500/40 text-rose-600 dark:text-rose-400'
                      : 'surface-card text-theme-secondary'
                  }`}
                >
                  <AlertTriangle className="w-3.5 h-3.5" /> Bug melden
                </button>
                <button
                  type="button"
                  onClick={() => setCategory('FEEDBACK')}
                  className={`py-2.5 px-3 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                    category === 'FEEDBACK'
                      ? 'bg-violet-500/10 border-violet-500/40 text-violet-600 dark:text-violet-400'
                      : 'surface-card text-theme-secondary'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" /> Feedback
                </button>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="feedback-message" className="block text-xs font-medium text-theme-secondary">
                  Nachricht <span className="text-rose-500">*</span>
                </label>
                <span
                  className={`text-[11px] font-medium tabular-nums ${
                    message.length >= MAX_MESSAGE_LENGTH
                      ? 'text-rose-500'
                      : message.length >= MAX_MESSAGE_LENGTH * 0.9
                        ? 'text-amber-500'
                        : 'text-theme-muted'
                  }`}
                >
                  {message.length} / {MAX_MESSAGE_LENGTH}
                </span>
              </div>
              <textarea
                id="feedback-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={MAX_MESSAGE_LENGTH}
                placeholder={
                  category === 'BUG'
                    ? 'Was ist passiert und wie lässt sich der Fehler reproduzieren?'
                    : 'Welche Ideen oder Verbesserungen wünschst du dir?'
                }
                rows={4}
                className="w-full px-3 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary text-sm focus:border-violet-500 placeholder:text-theme-muted/70 transition-colors"
                required
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="feedback-email" className="block text-xs font-medium text-theme-secondary">
                  E-Mail (optional)
                </label>
                {currentUser && (
                  <span className="text-[11px] font-medium text-violet-600 dark:text-violet-400">
                    @{currentUser.username}
                  </span>
                )}
              </div>
              <input
                id="feedback-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={MAX_EMAIL_LENGTH}
                placeholder="kontakt@beispiel.de"
                className="w-full px-3 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary text-sm focus:border-violet-500 placeholder:text-theme-muted/70 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2.5 px-4 rounded-xl font-semibold text-sm text-white transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                category === 'BUG'
                  ? 'bg-rose-600 hover:bg-rose-500'
                  : 'bg-violet-600 hover:bg-violet-500'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Wird gesendet...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" /> Absenden
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default FeedbackModal;
