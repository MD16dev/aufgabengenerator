import { TaskData } from '../math/types';

export type BukSourceKind = 'original' | 'generated';
export type BukDifficulty = 'Basis' | 'Klausur' | 'Knifflig';

export interface BukProblemBox {
  name: string;
  input: string;
  question: string;
  note?: string;
}

export interface BukProofItem {
  id: string;
  title: string;
  topic: string;
  difficulty: BukDifficulty;
  sourceKind: BukSourceKind;
  sourceLabel: string;
  /** Problem statement with Markdown bold/italic/code and $...$ / $$...$$ LaTeX. */
  statement: string;
  /** Optional framed decision/optimization problem definitions (Exam-style Eingabe/Frage box). */
  problemBoxes?: BukProblemBox[];
  /** Optional code block (e.g. RAM or LOOP program) displayed monospace below statement. */
  codeBlock?: string;
  /** Optional markdown/LaTeX table (e.g. for reduction-chain classification tasks). */
  table?: {
    headers: string[];
    rows: string[][];
  };
  /** Progressive hints (shown one by one when requested). */
  hints: string[];
  /** Step-by-step model solution (Markdown + LaTeX, supports fenced ``` code blocks). */
  solutionSteps: string[];
  /** Optional standalone solution code block (e.g. LOOP/RAM program). */
  solutionCodeBlock?: string;
  /** Optional solution table (e.g. filled classification table). */
  solutionTable?: {
    headers: string[];
    rows: string[][];
  };
  /** Typical exam traps / Prof. Hoefer remarks. */
  commonPitfalls?: string[];
}

export interface BukProofCollectionMeta {
  typeId: string;
  title: string;
  shortTitle: string;
  description: string;
  wikiSlug: string;
}

export interface BukProofTaskData extends TaskData {
  proofTask: BukProofItem;
  collectionMeta: BukProofCollectionMeta;
  collectionSize: number;
  originalCount: number;
  generatedCount: number;
  collection?: BukProofItem[];
}

export type BukKnowledgeTopicId =
  | 'all'
  | 'grundlagen'
  | 'entscheidbarkeit'
  | 'semi_pcp'
  | 'loop_while'
  | 'p_np'
  | 'np_approx';

export type BukKnowledgeCardKind = 'definition' | 'proof';

export interface BukKnowledgeCard {
  id: string;
  topicId: Exclude<BukKnowledgeTopicId, 'all'>;
  topicLabel: string;
  subtopic: string;
  cardKind?: BukKnowledgeCardKind;
  sourceKind: BukSourceKind;
  sourceLabel: string;
  question: string;
  answer: string;
}

export interface BukKnowledgeTopicOption {
  id: BukKnowledgeTopicId;
  label: string;
  shortLabel: string;
}

export interface BukKnowledgeTaskData extends TaskData {
  flashcard: BukKnowledgeCard;
  availableTopics: BukKnowledgeTopicOption[];
  deckSize: number;
  originalCount: number;
  generatedCount: number;
  definitionCount: number;
  proofCount: number;
  deck?: BukKnowledgeCard[];
}
