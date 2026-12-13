import React, { useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  Search,
  Play,
  ArrowRight,
  Lightbulb,
  AlertTriangle,
  Link2,
  Layers,
  X,
} from 'lucide-react';
import {
  ALL_WIKI_ARTICLES,
  WIKI_MODULES,
  getWikiArticleBySlug,
  getWikiModuleMeta,
  type WikiArticle,
  type WikiModuleId,
} from '../data/wiki';
import { LatexTextRenderer } from './MathRenderer';
import { WikiDiagram } from './WikiDiagram';

interface WikiPageProps {
  articleSlug: string | null;
  onSelectArticle: (slug: string) => void;
  onJumpToTask: (moduleId: string, taskId: string) => void;
}

export const WikiPage: React.FC<WikiPageProps> = ({
  articleSlug,
  onSelectArticle,
  onJumpToTask,
}) => {
  const activeArticle = useMemo(() => getWikiArticleBySlug(articleSlug), [articleSlug]);
  const [selectedModule, setSelectedModule] = useState<WikiModuleId>(activeArticle.moduleId);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Sync module tab when navigating to an article from another module (e.g., via "Siehe auch" or URL)
  useEffect(() => {
    if (activeArticle.moduleId !== selectedModule) {
      setSelectedModule(activeArticle.moduleId);
      setCategoryFilter('all');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeArticle.slug]);

  const activeModuleMeta = useMemo(() => getWikiModuleMeta(selectedModule), [selectedModule]);
  const articleModuleMeta = useMemo(
    () => getWikiModuleMeta(activeArticle.moduleId),
    [activeArticle.moduleId],
  );

  const handleModuleSwitch = (modId: WikiModuleId) => {
    setSelectedModule(modId);
    setCategoryFilter('all');
    setSearchQuery('');
    const firstInMod = ALL_WIKI_ARTICLES.find((a) => a.moduleId === modId);
    if (firstInMod && firstInMod.slug !== activeArticle.slug) {
      onSelectArticle(firstInMod.slug);
    }
  };

  // When searching, search across ALL modules; otherwise filter to the selected module + category
  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return ALL_WIKI_ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q)) ||
          a.sections.some(
            (s) =>
              s.heading.toLowerCase().includes(q) ||
              s.body.some((p) => p.toLowerCase().includes(q)),
          ),
      );
    }
    return ALL_WIKI_ARTICLES.filter((a) => {
      if (a.moduleId !== selectedModule) return false;
      if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
      return true;
    });
  }, [searchQuery, selectedModule, categoryFilter]);

  const groupedArticles = useMemo(() => {
    if (searchQuery.trim()) {
      return WIKI_MODULES.map((m) => ({
        id: m.id,
        label: `${m.abbreviation} — ${m.name}`,
        articles: filteredArticles.filter((a) => a.moduleId === m.id),
      })).filter((g) => g.articles.length > 0);
    }
    return activeModuleMeta.categories
      .map((cat) => ({
        id: cat.id,
        label: cat.label,
        articles: filteredArticles.filter((a) => a.category === cat.id),
      }))
      .filter((g) => g.articles.length > 0);
  }, [filteredArticles, activeModuleMeta, searchQuery]);

  const relatedArticles = useMemo(
    () =>
      activeArticle.relatedSlugs
        .map((slug) => ALL_WIKI_ARTICLES.find((a) => a.slug === slug))
        .filter((a): a is WikiArticle => Boolean(a)),
    [activeArticle],
  );

  const handleOpenArticle = (slug: string) => {
    onSelectArticle(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 animate-fadeIn" id="wiki-page-root">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold font-display tracking-tight text-theme-primary flex items-center gap-2.5">
            <BookMarked className="w-6 h-6 text-violet-600 dark:text-violet-400" />
            Wissens-Wiki
          </h2>
          <p className="text-theme-muted text-sm mt-1">
            Kompakte Konzepte, Formeln &amp; Rechenbeispiele aus allen Modulen — mit direktem Sprung in die Übung.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-theme-card border border-theme-border text-theme-muted self-start sm:self-auto">
          {ALL_WIKI_ARTICLES.length} Artikel · {WIKI_MODULES.length} Module
        </span>
      </div>

      {/* Top Module Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
        {WIKI_MODULES.map((mod) => {
          const isSelected = selectedModule === mod.id && !searchQuery.trim();
          const count = ALL_WIKI_ARTICLES.filter((a) => a.moduleId === mod.id).length;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => handleModuleSwitch(mod.id)}
              className={`px-3.5 py-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                isSelected
                  ? 'bg-violet-600 text-white border-violet-600 shadow-sm'
                  : 'bg-theme-card border-theme-border text-theme-primary hover:border-violet-500/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold font-display text-sm">{mod.abbreviation}</span>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-theme-bg text-theme-muted'
                  }`}
                >
                  {count}
                </span>
              </div>
              <span
                className={`text-[11px] block truncate mt-0.5 ${
                  isSelected ? 'text-violet-100' : 'text-theme-muted'
                }`}
              >
                {mod.name}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR: Search + Category Filter + Article Index */}
        <aside className="lg:col-span-4 glass-panel rounded-2xl p-4 lg:sticky lg:top-20">
          {/* Search */}
          <div className="relative mb-3">
            <Search className="w-4 h-4 text-theme-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Alle Module durchsuchen (CRC, AVL, Paging)…"
              className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-theme-input border border-theme-border text-theme-primary placeholder:text-theme-muted focus:outline-none focus:border-violet-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-theme-muted hover:text-theme-primary cursor-pointer"
                aria-label="Suche zurücksetzen"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter Pills (for active module when not searching) */}
          {!searchQuery.trim() && activeModuleMeta.categories.length > 1 && (
            <div className="flex flex-wrap gap-1 mb-4 pb-3 border-b border-theme-border">
              <button
                type="button"
                onClick={() => setCategoryFilter('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                  categoryFilter === 'all'
                    ? 'bg-violet-600 text-white'
                    : 'bg-theme-card text-theme-muted hover:text-theme-primary border border-theme-border'
                }`}
              >
                Alle
              </button>
              {activeModuleMeta.categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                    categoryFilter === cat.id
                      ? 'bg-violet-600 text-white'
                      : 'bg-theme-card text-theme-muted hover:text-theme-primary border border-theme-border'
                  }`}
                >
                  {cat.shortLabel}
                </button>
              ))}
            </div>
          )}

          {/* Grouped Article List */}
          <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
            {groupedArticles.map((group) => (
              <div key={group.id}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-theme-muted px-2 mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-violet-500" />
                  {group.label}
                </div>
                <div className="space-y-1">
                  {group.articles.map((art) => {
                    const isActive = art.slug === activeArticle.slug;
                    return (
                      <button
                        key={art.slug}
                        type="button"
                        onClick={() => handleOpenArticle(art.slug)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-all cursor-pointer border ${
                          isActive
                            ? 'bg-violet-500/10 border-violet-500/45 text-violet-700 dark:text-violet-300 font-semibold'
                            : 'bg-transparent border-transparent text-theme-secondary hover:bg-theme-card hover:text-theme-primary'
                        }`}
                      >
                        {art.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {groupedArticles.length === 0 && (
              <div className="py-8 text-center text-xs text-theme-muted">
                Keine Artikel passend zu „{searchQuery}“ gefunden.
              </div>
            )}
          </div>
        </aside>

        {/* RIGHT MAIN ARTICLE (Wikipedia Style) */}
        <article className="lg:col-span-8 glass-panel rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Breadcrumb + Top Practice CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-theme-border">
            <div>
              <div className="text-[11px] font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider">
                {articleModuleMeta.name} · {activeArticle.categoryLabel}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-theme-primary mt-1">
                {activeArticle.title}
              </h1>
            </div>
            {activeArticle.practiceTasks[0] && (
              <button
                type="button"
                onClick={() =>
                  onJumpToTask(
                    activeArticle.practiceTasks[0].moduleId,
                    activeArticle.practiceTasks[0].taskId,
                  )
                }
                className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Jetzt üben
              </button>
            )}
          </div>

          {/* Lead Summary + Wikipedia Infobox */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-7 text-sm sm:text-base text-theme-primary leading-relaxed">
              <LatexTextRenderer text={activeArticle.summary} />
              <div className="flex flex-wrap gap-1.5 mt-4">
                {activeArticle.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-theme-bg border border-theme-border text-theme-muted"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="md:col-span-5 rounded-xl bg-theme-card border border-theme-border overflow-hidden">
              <div className="px-3.5 py-2 bg-violet-500/10 border-b border-theme-border text-[11px] font-bold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                Kurzübersicht
              </div>
              <dl className="divide-y divide-theme-border/60">
                {activeArticle.infobox.map((row) => (
                  <div key={row.label} className="px-3.5 py-2 text-xs">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-theme-muted">
                      {row.label}
                    </dt>
                    <dd className="text-theme-primary font-medium mt-0.5">
                      <LatexTextRenderer text={row.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Wikipedia-Style Table of Contents */}
          {activeArticle.sections.length >= 2 && (
            <nav
              aria-label="Inhaltsverzeichnis"
              className="rounded-xl bg-theme-card border border-theme-border p-3.5"
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-theme-muted mb-2">
                Inhaltsverzeichnis
              </div>
              <ol className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
                {activeArticle.sections.map((sec, idx) => (
                  <li key={sec.heading}>
                    <a
                      href={`#wiki-sec-${idx}`}
                      className="text-violet-700 dark:text-violet-300 hover:underline font-medium"
                    >
                      {idx + 1}. {sec.heading}
                    </a>
                  </li>
                ))}
                {activeArticle.example && (
                  <li>
                    <a
                      href="#wiki-example"
                      className="text-sky-700 dark:text-sky-300 hover:underline font-medium"
                    >
                      {activeArticle.sections.length + 1}. Rechenbeispiel
                    </a>
                  </li>
                )}
              </ol>
            </nav>
          )}

          {/* Article Sections */}
          <div className="space-y-6 pt-1">
            {activeArticle.sections.map((sec, secIdx) => (
              <section key={sec.heading} id={`wiki-sec-${secIdx}`} className="space-y-3 scroll-mt-24">
                <h2 className="text-lg font-bold font-display text-theme-primary pb-1 border-b border-theme-border/60">
                  <LatexTextRenderer text={sec.heading} />
                </h2>
                <div className="space-y-2.5 text-sm text-theme-secondary leading-relaxed">
                  {sec.body.map((para, idx) => (
                    <div key={idx}>
                      <LatexTextRenderer text={para} />
                    </div>
                  ))}
                </div>

                {sec.diagram && <WikiDiagram id={sec.diagram} caption={sec.diagramCaption} />}

                {sec.table && (
                  <div className="overflow-x-auto rounded-xl border border-theme-border my-3">
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-violet-500/10 border-b border-theme-border">
                          {sec.table.headers.map((h, i) => (
                            <th
                              key={i}
                              className="px-3.5 py-2.5 font-bold text-theme-primary whitespace-nowrap"
                            >
                              <LatexTextRenderer text={h} />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-theme-border/60">
                        {sec.table.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="bg-theme-card/50 hover:bg-theme-card transition-colors"
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 align-top ${
                                  cIdx === 0
                                    ? 'font-semibold text-theme-primary'
                                    : 'text-theme-secondary'
                                }`}
                              >
                                <LatexTextRenderer text={cell} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Worked Example Card */}
          {activeArticle.example && (
            <div id="wiki-example" className="rounded-xl bg-sky-500/5 border border-sky-500/25 p-5 space-y-3 scroll-mt-24">
              <div className="flex items-center gap-2 text-sm font-bold font-display text-sky-700 dark:text-sky-300">
                <Lightbulb className="w-4 h-4 shrink-0" />
                {activeArticle.example.title}
              </div>
              <ol className="list-decimal list-inside space-y-2 text-sm text-theme-primary">
                {activeArticle.example.steps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    <span className="inline-block align-top max-w-[94%]">
                      <LatexTextRenderer text={step} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Exam Tips & Traps */}
          {activeArticle.examTips.length > 0 && (
            <div className="rounded-xl bg-amber-500/5 border border-amber-500/30 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Klausur-Tipps &amp; typische Fallen
              </div>
              <ul className="space-y-1.5 text-sm text-theme-secondary">
                {activeArticle.examTips.map((tip, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-amber-500 font-bold">•</span>
                    <div className="flex-1">
                      <LatexTextRenderer text={tip} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Practice CTA Banner */}
          <div className="rounded-xl bg-gradient-to-r from-violet-600/10 via-indigo-600/10 to-sky-600/10 border border-violet-500/30 p-5">
            <div className="text-sm font-bold font-display text-theme-primary mb-1">
              Verstanden? Direkt an Aufgaben festigen!
            </div>
            <p className="text-xs text-theme-muted mb-3">
              Starte direkt einen passenden Aufgabengenerator zu diesem Thema.
            </p>
            <div className="flex flex-wrap gap-2">
              {activeArticle.practiceTasks.map((pt) => (
                <button
                  key={pt.taskId}
                  type="button"
                  onClick={() => onJumpToTask(pt.moduleId, pt.taskId)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {pt.label}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ))}
              {activeArticle.moduleId === 'datkom' &&
                !activeArticle.practiceTasks.some((p) => p.taskId === 'datkom_flashcards') && (
                  <button
                    type="button"
                    onClick={() => onJumpToTask('datkom', 'datkom_flashcards')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-theme-card hover:border-violet-500/40 border border-theme-border text-theme-secondary hover:text-theme-primary text-xs font-semibold transition-colors cursor-pointer"
                  >
                    DatKom Karteikarten
                  </button>
                )}
            </div>
          </div>

          {/* See Also (Wikipedia cross-links — works across modules too!) */}
          {relatedArticles.length > 0 && (
            <div className="pt-4 border-t border-theme-border">
              <div className="text-xs font-bold uppercase tracking-wider text-theme-muted mb-2.5 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-violet-500" />
                Siehe auch
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedArticles.map((rel) => (
                  <button
                    key={rel.slug}
                    type="button"
                    onClick={() => handleOpenArticle(rel.slug)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-theme-card hover:bg-violet-500/10 border border-theme-border hover:border-violet-500/40 text-xs font-medium text-theme-primary transition-colors cursor-pointer"
                  >
                    <span>{rel.title}</span>
                    <ArrowRight className="w-3 h-3 text-violet-500" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    </div>
  );
};

export default WikiPage;
