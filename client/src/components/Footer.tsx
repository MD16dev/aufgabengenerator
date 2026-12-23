import { Github } from 'lucide-react';
import { ChristmasFooterWish } from './ChristmasExtras';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full border-t border-theme-border/80 mt-8 relative z-10">
      <div className="py-5 flex flex-col sm:flex-row items-center justify-between gap-3 max-w-6xl w-full mx-auto px-4 sm:px-6 text-xs text-theme-muted">
        <div className="flex flex-col items-center sm:items-start gap-1">
          <p className="font-medium">
            © {new Date().getFullYear()} AufgabenGenerator · Entwickelt für Uni-Kommilitonen
          </p>
          <ChristmasFooterWish />
        </div>
        <a
          href="https://github.com/MD16dev/aufgabengenerator"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-theme-card hover:border-violet-500/30 border border-theme-border text-theme-secondary hover:text-theme-primary font-medium rounded-lg transition-colors shrink-0"
        >
          <Github className="w-3.5 h-3.5" aria-hidden="true" /> GitHub
        </a>
      </div>
    </footer>
  );
};

export default Footer;
