import React, { useState, useEffect } from 'react';
import { X, Lock, User, RefreshCw, KeyRound, BadgeCheck } from 'lucide-react';
import { API_BASE } from '../config';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: { id: string; username: string }, token: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [username, setUsername] = useState<string>('');
  const [displayName, setDisplayName] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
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
    if (username.trim() === '' || password.trim() === '') return;

    setError(null);
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const response = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
          ...(isLogin ? {} : { displayName: displayName.trim() }),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error?.message || 'Authentifizierung fehlgeschlagen.');
      }

      localStorage.setItem('auth_token', data.token);
      onAuthSuccess(data.user, data.token);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Verbindung fehlgeschlagen.');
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
        className="w-full max-w-md p-6 sm:p-7 rounded-2xl glass-panel relative animate-scaleIn"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        id="auth-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Schließen"
          className="absolute top-4 right-4 p-1.5 text-theme-muted hover:text-theme-primary hover:bg-theme-card rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-violet-500/10 rounded-xl border border-violet-500/20 text-violet-600 dark:text-violet-400">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 id="auth-modal-title" className="text-lg font-bold font-display text-theme-primary leading-tight">
              {isLogin ? 'Anmelden' : 'Account erstellen'}
            </h2>
            <p className="text-xs text-theme-muted mt-0.5">
              {isLogin
                ? 'Synchronisiere deine Punkte, Prüfungen und Duelle.'
                : 'Erstelle ein Profil für Ranglisten, Prüfungen & Duelle.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="auth-username" className="block text-xs font-medium text-theme-secondary mb-1.5">
              Benutzername
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" aria-hidden="true" />
              <input
                id="auth-username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="z. B. max_mustermann"
                className="w-full pl-9 pr-3.5 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary placeholder:text-theme-muted/70 focus:border-violet-500 transition-colors text-sm"
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label htmlFor="auth-displayname" className="block text-xs font-medium text-theme-secondary mb-1.5">
                Anzeigename
              </label>
              <div className="relative">
                <BadgeCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" aria-hidden="true" />
                <input
                  id="auth-displayname"
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="z. B. Max"
                  className="w-full pl-9 pr-3.5 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary placeholder:text-theme-muted/70 focus:border-violet-500 transition-colors text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-password" className="block text-xs font-medium text-theme-secondary mb-1.5">
              Passwort
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" aria-hidden="true" />
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3.5 py-2.5 bg-theme-input border border-theme-border rounded-xl text-theme-primary placeholder:text-theme-muted/70 focus:border-violet-500 transition-colors text-sm"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/20 text-xs font-medium rounded-xl leading-relaxed">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || username.trim() === '' || password.trim() === ''}
            className="w-full py-2.5 mt-1 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-xl transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Verarbeiten...
              </>
            ) : (
              isLogin ? 'Einloggen' : 'Registrieren'
            )}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-theme-border text-center text-xs text-theme-muted">
          {isLogin ? 'Noch keinen Account?' : 'Bereits registriert?'}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setDisplayName('');
              setError(null);
            }}
            className="ml-1.5 text-violet-600 dark:text-violet-400 font-semibold hover:underline cursor-pointer"
          >
            {isLogin ? 'Jetzt registrieren' : 'Jetzt einloggen'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
