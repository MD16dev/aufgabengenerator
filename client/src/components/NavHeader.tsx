import { GraduationCap, Home, BookOpen, BookMarked, Trophy, User, ShieldCheck, LogIn, LogOut, RefreshCw, MessageSquare, HelpCircle, Swords, FileText } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { ChristmasSantaHat } from './ChristmasExtras';
import type { UserProfile } from '../types';

type TabType = 'home' | 'tasks' | 'wiki' | 'leaderboard' | 'profile' | 'admin' | 'duels' | 'exam';

interface NavHeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  setActiveTaskId: (id: string | null) => void;
  user: UserProfile | null;
  loadingUser: boolean;
  isAdmin: boolean;
  onLogout: () => void;
  onOpenFeedback: () => void;
  onOpenOnboarding: () => void;
  onOpenAuth: () => void;
}

const TABS: { id: TabType; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Start', icon: <Home className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'tasks', label: 'Aufgaben', icon: <BookOpen className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'wiki', label: 'Wiki', icon: <BookMarked className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'duels', label: 'Duelle', icon: <Swords className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'exam', label: 'Prüfung', icon: <FileText className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'leaderboard', label: 'Ranking', icon: <Trophy className="w-3.5 h-3.5" aria-hidden="true" /> },
  { id: 'profile', label: 'Profil', icon: <User className="w-3.5 h-3.5" aria-hidden="true" /> },
];

export const NavHeader: React.FC<NavHeaderProps> = ({
  activeTab, setActiveTab, setActiveTaskId, user, loadingUser, isAdmin,
  onLogout, onOpenFeedback, onOpenOnboarding, onOpenAuth,
}) => {
  const goHome = () => { setActiveTab('home'); setActiveTaskId(null); };

  const visibleTabs = isAdmin
    ? [...TABS, { id: 'admin' as TabType, label: 'Admin', icon: <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" /> }]
    : TABS;

  return (
    <header className="w-full border-b border-theme-border bg-theme-bg/80 backdrop-blur-xl sticky top-0 z-40 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="relative flex items-center" id="brand-logo-panel">
          <ChristmasSantaHat />
          <button
            type="button"
            onClick={goHome}
            className="flex items-center gap-2.5 cursor-pointer group text-left rounded-lg"
          >
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center shadow-sm shadow-violet-500/20 ring-1 ring-white/15 group-hover:scale-[1.03] transition-transform">
              <GraduationCap className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div className="leading-none">
              <span className="block text-[15px] font-bold font-display tracking-tight text-theme-primary">
                AufgabenGenerator
              </span>
              <span className="hidden sm:block text-[11px] text-theme-muted font-medium mt-0.5">
                Informatik &amp; Mathe
              </span>
            </div>
          </button>
        </div>

        {/* Primary Navigation */}
        <nav
          aria-label="Hauptnavigation"
          id="navigation-tabs-list"
          className="order-3 lg:order-2 w-full lg:w-auto flex flex-wrap items-center justify-center gap-0.5 bg-theme-card border border-theme-border p-1 rounded-xl"
        >
          {visibleTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-theme-bg text-theme-primary font-semibold shadow-sm ring-1 ring-theme-border'
                    : 'text-theme-muted hover:text-theme-primary font-medium'
                }`}
              >
                <span className={isActive ? 'text-violet-600 dark:text-violet-400' : ''}>
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="order-2 lg:order-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenFeedback}
            className="h-9 w-9 bg-theme-card hover:bg-violet-500/10 border border-theme-border hover:border-violet-500/30 rounded-lg text-theme-muted hover:text-theme-primary transition-colors cursor-pointer flex items-center justify-center"
            title="Bug melden / Feedback"
            aria-label="Bug melden oder Feedback senden"
            id="feedback-btn"
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenOnboarding}
            className="h-9 w-9 bg-theme-card hover:bg-violet-500/10 border border-theme-border hover:border-violet-500/30 rounded-lg text-theme-muted hover:text-theme-primary transition-colors cursor-pointer flex items-center justify-center"
            title="Einführungstour starten"
            aria-label="Einführungstour starten"
            id="help-btn"
          >
            <HelpCircle className="w-4 h-4" aria-hidden="true" />
          </button>
          <ThemeToggle />

          <div className="h-5 w-px bg-theme-border mx-0.5 hidden sm:block" aria-hidden="true" />

          {loadingUser ? (
            <div className="w-9 h-9 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 text-violet-500 animate-spin" aria-hidden="true" />
            </div>
          ) : user ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="hidden sm:flex items-center gap-2 h-9 pl-1.5 pr-3 bg-theme-card hover:border-violet-500/30 border border-theme-border rounded-lg transition-colors cursor-pointer"
                title="Profil öffnen"
              >
                <div className="w-6 h-6 rounded-md bg-violet-500/15 text-violet-600 dark:text-violet-400 flex items-center justify-center overflow-hidden text-[10px] font-bold uppercase shrink-0">
                  {user.profilePic ? (
                    <img src={user.profilePic} alt="" className="w-full h-full object-cover" />
                  ) : (
                    user.displayName.substring(0, 2)
                  )}
                </div>
                <span className="text-xs font-semibold text-theme-primary max-w-[100px] truncate">
                  {user.displayName}
                </span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="h-9 px-2.5 bg-theme-card hover:bg-rose-500/10 hover:border-rose-500/30 text-theme-muted hover:text-rose-600 dark:hover:text-rose-400 font-medium rounded-lg text-xs border border-theme-border transition-colors cursor-pointer flex items-center gap-1.5"
                title="Abmelden"
                aria-label="Abmelden"
                id="login-btn"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="sm:hidden">Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="h-9 flex items-center gap-1.5 px-3.5 bg-violet-600 hover:bg-violet-500 text-white font-semibold rounded-lg text-xs shadow-sm shadow-violet-600/20 transition-colors cursor-pointer"
              id="login-btn"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" /> Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavHeader;
