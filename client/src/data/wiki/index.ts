import type { WikiArticle, WikiModuleId, WikiModuleMeta } from './types';
import { DATKOM_WIKI_ARTICLES, WIKI_LAYERS } from './datkomWiki';
import { BUK_WIKI_ARTICLES } from './bukWiki';
import { LIN_ALG_WIKI_ARTICLES } from './linAlgWiki';
import { DSAL_WIKI_ARTICLES } from './dsalWiki';
import { OS_WIKI_ARTICLES } from './osWiki';

export * from './types';

// Adapt DatKom articles (which use `layer` / `layerLabel`) to the unified `category` / `categoryLabel` shape
const NORMALIZED_DATKOM: WikiArticle[] = DATKOM_WIKI_ARTICLES.map((a) => ({
  slug: a.slug,
  title: a.title,
  moduleId: 'datkom',
  category: a.layer,
  categoryLabel: a.layerLabel,
  summary: a.summary,
  tags: a.tags,
  infobox: a.infobox,
  sections: a.sections,
  example: a.example,
  examTips: a.examTips,
  relatedSlugs: a.relatedSlugs,
  practiceTasks: a.practiceTasks,
}));

export const WIKI_MODULES: WikiModuleMeta[] = [
  {
    id: 'datkom',
    name: 'Datenkommunikation',
    abbreviation: 'DatKom',
    categories: WIKI_LAYERS.map((l) => ({
      id: l.id,
      label: l.label,
      shortLabel: l.shortLabel,
    })),
  },
  {
    id: 'buk',
    name: 'Berechenbarkeit und Komplexität',
    abbreviation: 'BuK',
    categories: [
      { id: 'grundlagen', label: 'Grundlagen & Rechnermodelle', shortLabel: 'TM & RAM' },
      { id: 'berechenbarkeit', label: 'Berechenbarkeit & Unentscheidbarkeit', shortLabel: 'Berechenbarkeit' },
      { id: 'turing_maechtigkeit', label: 'LOOP, WHILE & Turing-Mächtigkeit', shortLabel: 'LOOP & WHILE' },
      { id: 'komplexitaet', label: 'Komplexitätstheorie (P & NP)', shortLabel: 'P, NP & NPC' },
      { id: 'approximation', label: 'Approximation & Ausblick', shortLabel: 'Approx & coNP' },
    ],
  },
  {
    id: 'lin_alg',
    name: 'Lineare Algebra',
    abbreviation: 'LA',
    categories: [
      { id: 'grundlagen', label: 'Grundlagen & Matrizen', shortLabel: 'Grundlagen' },
      { id: 'koerper', label: 'Endliche Körper', shortLabel: 'Körper' },
      { id: 'abbildungen', label: 'Lineare Abbildungen', shortLabel: 'Abbildungen' },
      { id: 'eigenwerte', label: 'Eigenwerte & Eigenräume', shortLabel: 'Eigenwerte' },
      { id: 'codes', label: 'Lineare Codes', shortLabel: 'Codes' },
    ],
  },
  {
    id: 'algo_struct',
    name: 'Algorithmen & Datenstrukturen',
    abbreviation: 'DSAL',
    categories: [
      { id: 'baeume', label: 'Bäume', shortLabel: 'Bäume' },
      { id: 'sortieren', label: 'Sortierverfahren', shortLabel: 'Sortieren' },
      { id: 'graphen', label: 'Graphenalgorithmen', shortLabel: 'Graphen' },
      { id: 'hashing', label: 'Hashverfahren', shortLabel: 'Hashing' },
      { id: 'optimierung', label: 'Optimierung', shortLabel: 'Optimierung' },
    ],
  },
  {
    id: 'os',
    name: 'Betriebssysteme',
    abbreviation: 'BUS',
    categories: [
      { id: 'speicher', label: 'Speicherverwaltung', shortLabel: 'Speicher' },
      { id: 'scheduling', label: 'Prozesse & Scheduling', shortLabel: 'Scheduling' },
    ],
  },
];

export const ALL_WIKI_ARTICLES: WikiArticle[] = [
  ...NORMALIZED_DATKOM,
  ...BUK_WIKI_ARTICLES,
  ...LIN_ALG_WIKI_ARTICLES,
  ...DSAL_WIKI_ARTICLES,
  ...OS_WIKI_ARTICLES,
];

export function getWikiArticleBySlug(slug: string | null | undefined): WikiArticle {
  if (slug) {
    const found = ALL_WIKI_ARTICLES.find((a) => a.slug === slug);
    if (found) return found;
  }
  return ALL_WIKI_ARTICLES[0];
}

export function getWikiModuleMeta(moduleId: WikiModuleId): WikiModuleMeta {
  return WIKI_MODULES.find((m) => m.id === moduleId) || WIKI_MODULES[0];
}
