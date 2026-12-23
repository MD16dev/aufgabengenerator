import { describe, it, expect } from 'vitest';
import {
  ALL_BUK_PROOF_COLLECTIONS,
  generateBukKnowledge,
  generateBukProofRice,
  generateBukProofClassification,
  generateBukProofLoopWhile,
} from '../../services/buk';
import { getTaskGenerator } from '../../services/math/registry';
import { buildExamPlan } from '../../services/exam/examService';
import { buildExamLatexDocument, compileExamToPdf } from '../../services/exam/examPdfService';
import { execFileSync } from 'child_process';

describe('BuK module generators & collections', () => {
  it('registers all 8 proof collections and knowledge generator in the registry', () => {
    const expectedIds = [
      'buk_knowledge',
      'buk_proof_rice',
      'buk_proof_reductions',
      'buk_proof_tm_ram',
      'buk_proof_loop_while',
      'buk_proof_pcp',
      'buk_proof_np_membership',
      'buk_proof_np_reductions',
      'buk_proof_classification',
    ];
    for (const id of expectedIds) {
      expect(getTaskGenerator(id), `missing generator ${id}`).toBeDefined();
    }
  });

  it('every proof collection contains both original Hoefer tasks and generated variants with valid metadata', () => {
    const seenIds = new Set<string>();
    for (const { meta, items } of ALL_BUK_PROOF_COLLECTIONS) {
      expect(items.length).toBeGreaterThanOrEqual(7);
      const originals = items.filter((i) => i.sourceKind === 'original');
      const generated = items.filter((i) => i.sourceKind === 'generated');
      expect(originals.length, `${meta.typeId} should have original tasks`).toBeGreaterThan(0);
      expect(generated.length, `${meta.typeId} should have generated variants`).toBeGreaterThan(0);

      for (const item of items) {
        expect(seenIds.has(item.id), `duplicate task id ${item.id}`).toBe(false);
        seenIds.add(item.id);
        expect(item.title.length).toBeGreaterThan(3);
        expect(item.sourceLabel).toBe(
          item.sourceKind === 'original' ? 'Originalaufgabe' : 'Neu generiert',
        );
        expect(item.statement.length).toBeGreaterThan(15);
        expect(item.solutionSteps.length).toBeGreaterThan(0);
        expect(item.hints.length).toBeGreaterThan(0);
      }
    }
  });

  it('supports filtering by sourceKind (original vs generated) and returning the full collection', () => {
    const origOnly = generateBukProofRice({ source: 'original', collection: '1' });
    expect(origOnly.collection?.length).toBe(origOnly.originalCount);
    expect(origOnly.collection?.every((c) => c.sourceKind === 'original')).toBe(true);

    const genOnly = generateBukProofRice({ source: 'generated', collection: '1' });
    expect(genOnly.collection?.length).toBe(genOnly.generatedCount);
    expect(genOnly.collection?.every((c) => c.sourceKind === 'generated')).toBe(true);
  });

  it('knowledge card generator supports topic, kind (definition vs proof), and source filtering', () => {
    const full = generateBukKnowledge({ topic: 'all', deck: '1' });
    expect(full.deckSize).toBeGreaterThanOrEqual(75);
    expect(full.deck?.length).toBe(full.deckSize);
    expect(full.originalCount).toBeGreaterThan(0);
    expect(full.generatedCount).toBeGreaterThan(0);
    expect(full.definitionCount).toBeGreaterThanOrEqual(45);
    expect(full.proofCount).toBeGreaterThanOrEqual(20);
    expect(full.definitionCount + full.proofCount).toBe(full.deckSize);

    const defsOnly = generateBukKnowledge({ topic: 'all', kind: 'definition', deck: '1' });
    expect(defsOnly.deck?.every((c) => (c.cardKind ?? 'definition') === 'definition')).toBe(true);
    expect(defsOnly.deckSize).toBe(full.definitionCount);

    const proofsOnly = generateBukKnowledge({ topic: 'all', kind: 'proof', deck: '1' });
    expect(proofsOnly.deck?.every((c) => c.cardKind === 'proof')).toBe(true);
    expect(proofsOnly.deckSize).toBe(full.proofCount);

    const riceTopic = generateBukKnowledge({ topic: 'entscheidbarkeit', deck: '1' });
    expect(riceTopic.deck?.every((c) => c.topicId === 'entscheidbarkeit')).toBe(true);
    expect(riceTopic.deckSize).toBeGreaterThanOrEqual(8);
  });

  it('builds a valid self-graded exam plan for buk', () => {
    const plan = buildExamPlan('buk', 90);
    expect(plan.length).toBeGreaterThanOrEqual(5);
    for (const item of plan) {
      expect(item.taskTypeId.startsWith('buk_')).toBe(true);
      expect(item.autoGraded).toBe(false);
      expect(item.maxPoints).toBeGreaterThan(0);
    }
  });

  it('generates valid LaTeX exam document for BuK tasks with code blocks and solution tables', () => {
    const rice = generateBukProofRice();
    const lw = generateBukProofLoopWhile({ source: 'original' });
    const cls = generateBukProofClassification({ source: 'original' });
    const know = generateBukKnowledge();

    const tex = buildExamLatexDocument({
      moduleId: 'buk',
      moduleLabel: 'Berechenbarkeit und Komplexität (BuK)',
      durationMin: 90,
      includeSolutions: true,
      items: [
        { taskTypeId: 'buk_proof_rice', category: 'Satz von Rice', maxPoints: 8, task: rice },
        { taskTypeId: 'buk_proof_loop_while', category: 'LOOP/WHILE', maxPoints: 8, task: lw },
        { taskTypeId: 'buk_proof_classification', category: 'Tabellen', maxPoints: 10, task: cls },
        { taskTypeId: 'buk_knowledge', category: 'Wissen', maxPoints: 4, task: know },
      ],
    });

    expect(tex).toContain('\\documentclass');
    expect(tex).toContain('Berechenbarkeit und Komplexität (BuK)');
    expect(tex).toContain('\\end{document}');
    expect(tex).not.toContain('```');
    expect(tex).not.toContain('Originalaufgabe');
    expect(tex).not.toContain('Neu generiert');
    expect(tex).not.toContain('Klausur WS');
    expect(tex).not.toContain('Übungsblatt');

    // Verify ALL items across all 8 collections export without raw code fences and render problemBoxes cleanly
    const allItemsLatex = ALL_BUK_PROOF_COLLECTIONS.flatMap(({ meta, items }) =>
      items.map((item) => ({
        taskTypeId: meta.typeId,
        category: meta.shortTitle,
        maxPoints: 8,
        task: {
          type: meta.typeId,
          mathQuery: '',
          answer: '',
          prompt: item.statement,
          explanation: item.solutionSteps,
          examTable: item.table ? { headers: item.table.headers, rows: item.table.rows } : undefined,
          proofTask: item,
        },
      })),
    );
    const fullTex = buildExamLatexDocument({
      moduleId: 'buk',
      moduleLabel: 'Berechenbarkeit und Komplexität (BuK)',
      durationMin: 120,
      includeSolutions: true,
      items: allItemsLatex,
    });
    expect(fullTex).not.toContain('```');
    expect(fullTex).toContain('\\fbox{\\begin{minipage}');
    expect(fullTex).toContain('\\begin{verbatim}');
  });

  it('compiles a full BuK Probeklausur with solutions to PDF via pdflatex (if installed)', async () => {
    let hasPdflatex = false;
    try {
      execFileSync('pdflatex', ['--version'], { stdio: 'ignore' });
      hasPdflatex = true;
    } catch {
      hasPdflatex = false;
    }
    if (!hasPdflatex) return;

    const items = [
      { taskTypeId: 'buk_proof_rice', category: 'Satz von Rice', maxPoints: 8, task: generateBukProofRice({ source: 'original' }) },
      { taskTypeId: 'buk_proof_loop_while', category: 'LOOP/WHILE', maxPoints: 8, task: generateBukProofLoopWhile({ source: 'original' }) },
      { taskTypeId: 'buk_proof_classification', category: 'Tabellen', maxPoints: 10, task: generateBukProofClassification({ source: 'original' }) },
      { taskTypeId: 'buk_knowledge', category: 'Wissen', maxPoints: 4, task: generateBukKnowledge() },
    ];

    const pdf = await compileExamToPdf({
      moduleId: 'buk',
      moduleLabel: 'Berechenbarkeit und Komplexität (BuK)',
      durationMin: 90,
      includeSolutions: true,
      items,
    });

    expect(pdf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    expect(pdf.length).toBeGreaterThan(5000);
  }, 25000);
});
