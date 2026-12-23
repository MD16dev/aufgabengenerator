import {
  BukKnowledgeCard,
  BukKnowledgeTaskData,
  BukKnowledgeTopicId,
  BukProofCollectionMeta,
  BukProofItem,
  BukProofTaskData,
  BukSourceKind,
} from './types';
import { RICE_META, RICE_TASKS } from './riceTasks';
import { REDUCTIONS_META, REDUCTION_TASKS } from './reductionTasks';
import { TM_RAM_META, TM_RAM_TASKS } from './tmRamTasks';
import { LOOP_WHILE_META, LOOP_WHILE_TASKS } from './loopWhileTasks';
import { PCP_META, PCP_TASKS } from './pcpTasks';
import { NP_MEMBERSHIP_META, NP_MEMBERSHIP_TASKS } from './npMembershipTasks';
import { NP_REDUCTIONS_META, NP_REDUCTION_TASKS } from './npReductionTasks';
import { CLASSIFICATION_META, CLASSIFICATION_TASKS } from './classificationTasks';
import { BUK_KNOWLEDGE_CARDS, BUK_KNOWLEDGE_TOPICS } from './knowledgeCards';

export * from './types';

function makeProofCollectionGenerator(
  meta: BukProofCollectionMeta,
  items: BukProofItem[],
) {
  return (query?: Record<string, unknown>): BukProofTaskData => {
    const rawSource = typeof query?.source === 'string' ? query.source : 'all';
    const validSource: 'all' | BukSourceKind =
      rawSource === 'original' || rawSource === 'generated' ? rawSource : 'all';

    const pool =
      validSource === 'all'
        ? items
        : items.filter((item) => item.sourceKind === validSource);

    const effectivePool = pool.length > 0 ? pool : items;
    const excludeId = typeof query?.exclude === 'string' ? query.exclude : null;
    const candidates =
      excludeId && effectivePool.length > 1
        ? effectivePool.filter((i) => i.id !== excludeId)
        : effectivePool;

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const includeCollection = query?.collection === '1';

    const originalCount = items.filter((i) => i.sourceKind === 'original').length;
    const generatedCount = items.filter((i) => i.sourceKind === 'generated').length;

    return {
      type: meta.typeId,
      mathQuery: '',
      answer: '',
      prompt: chosen.statement,
      explanation: chosen.solutionSteps,
      examTable: chosen.table
        ? { headers: chosen.table.headers, rows: chosen.table.rows }
        : undefined,
      proofTask: chosen,
      collectionMeta: meta,
      collectionSize: effectivePool.length,
      originalCount,
      generatedCount,
      ...(includeCollection ? { collection: effectivePool } : {}),
    };
  };
}

export const generateBukProofRice = makeProofCollectionGenerator(RICE_META, RICE_TASKS);
export const generateBukProofReductions = makeProofCollectionGenerator(REDUCTIONS_META, REDUCTION_TASKS);
export const generateBukProofTmRam = makeProofCollectionGenerator(TM_RAM_META, TM_RAM_TASKS);
export const generateBukProofLoopWhile = makeProofCollectionGenerator(LOOP_WHILE_META, LOOP_WHILE_TASKS);
export const generateBukProofPcp = makeProofCollectionGenerator(PCP_META, PCP_TASKS);
export const generateBukProofNpMembership = makeProofCollectionGenerator(NP_MEMBERSHIP_META, NP_MEMBERSHIP_TASKS);
export const generateBukProofNpReductions = makeProofCollectionGenerator(NP_REDUCTIONS_META, NP_REDUCTION_TASKS);
export const generateBukProofClassification = makeProofCollectionGenerator(CLASSIFICATION_META, CLASSIFICATION_TASKS);

const VALID_KNOWLEDGE_TOPICS = new Set<string>([
  'all',
  'grundlagen',
  'entscheidbarkeit',
  'semi_pcp',
  'loop_while',
  'p_np',
  'np_approx',
]);

export function generateBukKnowledge(query?: Record<string, unknown>): BukKnowledgeTaskData {
  const rawTopic = typeof query?.topic === 'string' ? query.topic : 'all';
  const validTopic: BukKnowledgeTopicId = VALID_KNOWLEDGE_TOPICS.has(rawTopic)
    ? (rawTopic as BukKnowledgeTopicId)
    : 'all';

  const rawKind = typeof query?.kind === 'string' ? query.kind : 'all';
  const validKind: 'all' | 'definition' | 'proof' =
    rawKind === 'definition' || rawKind === 'proof' ? rawKind : 'all';

  const rawSource = typeof query?.source === 'string' ? query.source : 'all';
  const validSource: 'all' | BukSourceKind =
    rawSource === 'original' || rawSource === 'generated' ? rawSource : 'all';

  const topicBase: BukKnowledgeCard[] =
    validTopic === 'all'
      ? BUK_KNOWLEDGE_CARDS
      : BUK_KNOWLEDGE_CARDS.filter((c) => c.topicId === validTopic);

  let pool: BukKnowledgeCard[] = topicBase;

  if (validKind !== 'all') {
    const byKind = pool.filter((c) => (c.cardKind ?? 'definition') === validKind);
    if (byKind.length > 0) pool = byKind;
  }

  if (validSource !== 'all') {
    const bySource = pool.filter((c) => c.sourceKind === validSource);
    if (bySource.length > 0) pool = bySource;
  }

  const excludeId = typeof query?.exclude === 'string' ? query.exclude : null;
  const filtered = excludeId && pool.length > 1 ? pool.filter((c) => c.id !== excludeId) : pool;
  const card = filtered[Math.floor(Math.random() * filtered.length)];
  const includeDeck = query?.deck === '1';

  const kindBase =
    validKind === 'all'
      ? topicBase
      : topicBase.filter((c) => (c.cardKind ?? 'definition') === validKind);

  return {
    type: 'buk_knowledge',
    mathQuery: '',
    answer: '',
    prompt: card.question,
    explanation: [card.answer],
    proofTask: {
      id: card.id,
      title: card.subtopic,
      topic: card.topicLabel,
      difficulty: 'Basis',
      sourceKind: card.sourceKind,
      sourceLabel: card.sourceLabel,
      statement: card.question,
      hints: [],
      solutionSteps: [card.answer],
    },
    flashcard: card,
    availableTopics: BUK_KNOWLEDGE_TOPICS,
    deckSize: pool.length,
    originalCount: kindBase.filter((c) => c.sourceKind === 'original').length,
    generatedCount: kindBase.filter((c) => c.sourceKind === 'generated').length,
    definitionCount: topicBase.filter((c) => (c.cardKind ?? 'definition') === 'definition').length,
    proofCount: topicBase.filter((c) => c.cardKind === 'proof').length,
    ...(includeDeck ? { deck: pool } : {}),
  };
}

export const ALL_BUK_PROOF_COLLECTIONS = [
  { meta: RICE_META, items: RICE_TASKS },
  { meta: REDUCTIONS_META, items: REDUCTION_TASKS },
  { meta: TM_RAM_META, items: TM_RAM_TASKS },
  { meta: LOOP_WHILE_META, items: LOOP_WHILE_TASKS },
  { meta: PCP_META, items: PCP_TASKS },
  { meta: NP_MEMBERSHIP_META, items: NP_MEMBERSHIP_TASKS },
  { meta: NP_REDUCTIONS_META, items: NP_REDUCTION_TASKS },
  { meta: CLASSIFICATION_META, items: CLASSIFICATION_TASKS },
] as const;
