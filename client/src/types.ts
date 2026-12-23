export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  profilePic?: string;
  isAdmin?: boolean;
  semesterFilter?: 'all' | '2' | '3';
  createdAt: string;
  solvedCount: number;
  elo: number;
  eloLinAlg: number;
  eloOs: number;
  eloFormalSys: number;
  eloAlgoStruct: number;
  duelWins: number;
  duelLosses: number;
}

export interface LeaderboardItem {
  username: string;
  displayName: string;
  profilePic?: string;
  solvedCount: number;
  revealedCount?: number;
  module: string;
  isUser: boolean;
}

export interface EloLeaderboardItem {
  username: string;
  displayName: string;
  profilePic?: string;
  elo: number;
  eloLinAlg: number;
  eloOs: number;
  eloFormalSys: number;
  eloAlgoStruct: number;
  duelWins: number;
  duelLosses: number;
  isUser: boolean;
}

export type LeaderboardFilterType = 'global' | 'module' | 'task' | 'elo';

/**
 * Flexible tree node for JSON serialization (mirrors server/src/services/math/types.ts).
 * Supports binary trees (left/right), red-black color, AVL height, and B-tree
 * nodes (multiple keys + ordered children). `null` children are explicit.
 */
export interface TreeNodeJSON {
  value?: number;
  values?: number[];
  color?: 'red' | 'black';
  height?: number;
  left?: TreeNodeJSON | null;
  right?: TreeNodeJSON | null;
  children?: (TreeNodeJSON | null)[];
}

export interface ChoiceOption {
  id: string;
  tree?: TreeNodeJSON;
  caption?: string;
}

export interface TaskStep {
  instruction: string;
  kind: 'tree' | 'array' | 'text' | 'matrix' | 'graph';
  tree?: TreeNodeJSON;
  array?: number[];
  matrix?: number[][];
  answer?: string;
  annotation?: string;
}

export interface GraphJSON {
  directed: boolean;
  vertices: string[];
  edges: { from: string; to: string; weight?: number; label?: string }[];
  layout?: { vertex: string; x: number; y: number }[];
  nodeShape?: 'circle' | 'box';
}

export interface LineCodeJSON {
  encoding: string;
  bits: string;
  initialLevel: number;
  levels: number[];
  bipolar?: boolean;
  hasInitialLevel?: boolean;
  showInQuestion?: boolean;
  showBitsInQuestion?: boolean;
  mode?: 'decode' | 'encode' | 'identify';
}

export interface QamConstellationPoint {
  bits: string;
  phaseDeg: number;
  amp: number;
}

export interface QamConstellationJSON {
  points: QamConstellationPoint[];
  innerAmp: number;
  outerAmp: number;
}

export interface ExamTableJSON {
  headers: string[];
  rows: string[][];
  /** Optional expected values matching `rows` (null = prefilled/not graded, '*' = any non-empty value). */
  expectedRows?: (string | null)[][];
  caption?: string;
}

export interface IntermediateFieldJSON {
  id: string;
  label: string;
  placeholder?: string;
  expected?: string;
}

export interface BukProblemBoxJSON {
  name: string;
  input: string;
  question: string;
  note?: string;
}

export interface BukProofItemJSON {
  id: string;
  title: string;
  topic: string;
  difficulty: 'Basis' | 'Klausur' | 'Knifflig';
  sourceKind: 'original' | 'generated';
  sourceLabel: string;
  statement: string;
  problemBoxes?: BukProblemBoxJSON[];
  codeBlock?: string;
  table?: { headers: string[]; rows: string[][] };
  hints: string[];
  solutionSteps: string[];
  solutionCodeBlock?: string;
  solutionTable?: { headers: string[]; rows: string[][] };
  commonPitfalls?: string[];
}

/**
 * Unified task data shape returned by the backend (mirrors
 * server/src/services/math/types.ts). The frontend only needs these fields.
 */
export interface TaskData {
  type: string;
  mathQuery: string;
  answer: string;
  explanation?: string[];
  prompt?: string;
  inputHint?: string;
  renderMode?: 'text' | 'tree';
  tree?: TreeNodeJSON;
  choices?: ChoiceOption[];
  steps?: TaskStep[];
  graph?: GraphJSON;
  lineCode?: LineCodeJSON;
  qamConstellation?: QamConstellationJSON;
  examTable?: ExamTableJSON;
  examTitle?: string;
  intermediateFields?: IntermediateFieldJSON[];
  /** Optional explicit task description shown before the solution. */
  taskList?: string[];
  /** Optional self-check proof / knowledge payload (BuK module). */
  proofTask?: BukProofItemJSON;
}
