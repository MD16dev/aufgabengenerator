export type WikiModuleId = 'datkom' | 'buk' | 'lin_alg' | 'algo_struct' | 'os';

export type WikiDiagramId =
  | 'osi_encapsulation'
  | 'line_codes_compare'
  | 'qam8_constellation'
  | 'crc_shift_register'
  | 'arq_timeline'
  | 'aloha_vulnerability'
  | 'stp_topology'
  | 'ipv4_header'
  | 'nat_diagram'
  | 'tcp_handshake'
  | 'tcp_sliding_window'
  | 'avl_rotations'
  | 'paging_mmu';

export interface WikiInfoboxRow {
  label: string;
  value: string;
}

export interface WikiTable {
  headers: string[];
  rows: string[][];
}

export interface WikiSection {
  heading: string;
  body: string[];
  table?: WikiTable;
  diagram?: WikiDiagramId;
  diagramCaption?: string;
}

export interface WikiExample {
  title: string;
  steps: string[];
}

export interface WikiPracticeLink {
  moduleId: string;
  taskId: string;
  label: string;
}

export interface WikiArticle {
  slug: string;
  title: string;
  moduleId: WikiModuleId;
  category: string;
  categoryLabel: string;
  summary: string;
  tags: string[];
  infobox: WikiInfoboxRow[];
  sections: WikiSection[];
  example?: WikiExample;
  examTips: string[];
  relatedSlugs: string[];
  practiceTasks: WikiPracticeLink[];
}

export interface WikiModuleMeta {
  id: WikiModuleId;
  name: string;
  abbreviation: string;
  categories: { id: string; label: string; shortLabel: string }[];
}
