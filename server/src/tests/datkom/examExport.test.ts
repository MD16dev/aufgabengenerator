import { describe, it, expect } from 'vitest';
import { generateQamModulation, generateLineCodes, generateCDM } from '../../services/datkom/physicalLayer';
import { generateIpFragmentation, generateDistanceVector } from '../../services/datkom/networkLayer';
import {
  generateDijkstraRouting,
  generateNatTable,
  generateDvMultiRoundTable,
  generateArpTraceroute,
} from '../../services/datkom/networkAdvanced';
import { buildExamLatexDocument, compileExamToPdf } from '../../services/exam/examPdfService';

describe('DatKom Upgraded Graphics & Exam PDF Export', () => {
  it('attaches 8-QAM constellation circle diagram', () => {
    const task = generateQamModulation();
    expect(task.examTitle).toContain('8-QAM');
    expect(task.qamConstellation).toBeDefined();
    expect(task.qamConstellation!.points).toHaveLength(8);
    expect(task.qamConstellation!.innerAmp).toBe(0.5);
    expect(task.qamConstellation!.outerAmp).toBe(1);
  });

  it('attaches box-chain topology graph to IP-Fragmentierung (1-router and 2-router variants)', () => {
    const seenCounts = new Set<number>();
    for (let i = 0; i < 30; i++) {
      const task = generateIpFragmentation();
      expect(task.examTitle).toContain('IP-Fragmentierung');
      expect(task.graph).toBeDefined();
      expect(task.graph!.nodeShape).toBe('box');
      seenCounts.add(task.graph!.vertices.length);
    }
    expect(seenCounts).toEqual(new Set([3, 4]));
  });

  it('attaches intermediateFields to both CDM variants (superposition and decoding)', () => {
    const seenFieldCounts = new Set<number>();
    for (let i = 0; i < 30; i++) {
      const task = generateCDM();
      expect(task.intermediateFields).toBeDefined();
      const fields = task.intermediateFields!;
      seenFieldCounts.add(fields.length);
      for (const f of fields) {
        expect(f.id).toBeTruthy();
        expect(f.label).toBeTruthy();
        expect(f.expected).toBeTruthy();
      }
      if (fields.length === 2) {
        // Superposition: sA + sB = answer
        const sA = fields[0].expected!.split(',').map(Number);
        const sB = fields[1].expected!.split(',').map(Number);
        const ans = task.answer.split(',').map(Number);
        expect(sA).toHaveLength(8);
        expect(sB).toHaveLength(8);
        expect(ans).toEqual(sA.map((v, idx) => v + sB[idx]));
      } else {
        // Decoding: 3 blocks with +1/-1 -> bits 0/1
        expect(fields).toHaveLength(3);
        const bitsFromDots = fields.map((f) => (Number(f.expected) > 0 ? '0' : '1')).join('');
        expect(bitsFromDots).toBe(task.answer);
      }
    }
    expect(seenFieldCounts).toEqual(new Set([2, 3]));
  });

  it('attaches exam fill-in tables with expectedRows to Dijkstra, NAT, and DV', () => {
    const dijkstra = generateDijkstraRouting();
    expect(dijkstra.examTitle).toBe('Dijkstra-Algorithmus');
    expect(dijkstra.examTable?.headers[0]).toBe('Router');
    expect(dijkstra.examTable?.rows[0][1]).toBe('0, –');
    expect(dijkstra.examTable?.expectedRows).toHaveLength(6);
    expect(dijkstra.examTable?.expectedRows?.[0]).toHaveLength(7);
    expect(dijkstra.examTable?.expectedRows?.[0][0]).toBeNull();
    expect(dijkstra.examTable?.expectedRows?.[0][2]).toBe('·');

    const nat = generateNatTable();
    expect(nat.examTitle).toBe('Network Address Translation (NAT)');
    expect(nat.examTable?.headers).toContain('IP lokal');
    expect(nat.examTable?.expectedRows).toHaveLength(2);
    expect(nat.examTable?.expectedRows?.[0][0]).toBe('TCP');
    expect(nat.examTable?.expectedRows?.[1][6]).toBe('80');

    const dv = generateDvMultiRoundTable();
    expect(dv.examTitle).toBe('Distance-Vector-Routing');
    expect(dv.examTable?.headers[0]).toBe('Runde');
    expect(dv.examTable?.expectedRows).toHaveLength(3);
    expect(dv.examTable?.expectedRows?.[0].every((c) => c === null)).toBe(true);
    expect(dv.examTable?.expectedRows?.[1][1]).toBe('–');
  });

  it('builds a clean Probeklausur LaTeX document with inline solutions directly below each task', () => {
    const items = [
      { taskTypeId: 'datkom_l1_line_codes', category: 'Schicht 1', maxPoints: 3, task: generateLineCodes('encode') },
      { taskTypeId: 'datkom_l1_line_codes', category: 'Schicht 1', maxPoints: 3, task: generateLineCodes('identify') },
      { taskTypeId: 'datkom_l1_qam', category: 'Schicht 1', maxPoints: 2, task: generateQamModulation() },
      { taskTypeId: 'datkom_l3_fragmentation', category: 'Schicht 3', maxPoints: 3, task: generateIpFragmentation() },
      { taskTypeId: 'datkom_l3_dijkstra_routing', category: 'Schicht 3', maxPoints: 4, task: generateDijkstraRouting() },
      { taskTypeId: 'datkom_l3_distance_vector', category: 'Schicht 3', maxPoints: 3, task: generateDistanceVector() },
      { taskTypeId: 'datkom_l3_nat_table', category: 'Schicht 3', maxPoints: 3, task: generateNatTable() },
      { taskTypeId: 'datkom_l3_dv_table', category: 'Schicht 3', maxPoints: 4, task: generateDvMultiRoundTable() },
      { taskTypeId: 'datkom_l3_arp_traceroute', category: 'Schicht 3', maxPoints: 3, task: generateArpTraceroute() },
    ];

    const tex = buildExamLatexDocument({
      moduleId: 'datkom',
      moduleLabel: 'Datenkommunikation',
      durationMin: 90,
      includeSolutions: true,
      items,
    });

    expect(tex).toContain('Aufgabe 1\\quad Leitungscodes (Codieren)');
    expect(tex).toContain('Aufgabe 2\\quad Leitungscodes (Code erkennen)');
    expect(tex).toContain('Aufgabe 5\\quad Dijkstra-Algorithmus');
    expect(tex).toContain('\\draw[gray!65, dashed] (0,0) circle (1.15cm);');
    expect(tex).toContain('\\begin{tabular}{|c|c|c|c|c|c|c|}');
    expect(tex).toContain('\\Needspace{8\\baselineskip}');
    expect(tex).toContain('fill=white, inner sep=1.2pt');
    expect(tex).toContain('\\text{Router} & 0 & 1 & 2 & 3 & 4 & 5');
    // Must never double-escape \% into \\% (which LaTeX treats as newline + comment!)
    expect(tex).not.toMatch(/\\\\%/);
    expect(tex).toContain('label=\\textbf{\\alph*)}');
    expect(tex).toContain('\\begin{gathered}');
    expect(tex).not.toContain('Schritt 1:');
    // Solutions must appear inline right below each task, NOT in a separate section after \newpage
    expect(tex).not.toContain('\\newpage');
    const idxTask1 = tex.indexOf('Aufgabe 1\\quad');
    const idxSol1 = tex.indexOf('L\\"osung zu Aufgabe 1:');
    const idxTask2 = tex.indexOf('Aufgabe 2\\quad');
    expect(idxTask1).toBeGreaterThan(-1);
    expect(idxSol1).toBeGreaterThan(idxTask1);
    expect(idxTask2).toBeGreaterThan(idxSol1);
  });

  it('compiles a full DatKom Probeklausur to PDF with pdflatex (if installed)', async () => {
    const items = [
      { taskTypeId: 'datkom_l1_line_codes', category: 'Schicht 1', maxPoints: 3, task: generateLineCodes() },
      { taskTypeId: 'datkom_l1_qam', category: 'Schicht 1', maxPoints: 2, task: generateQamModulation() },
      { taskTypeId: 'datkom_l3_fragmentation', category: 'Schicht 3', maxPoints: 3, task: generateIpFragmentation() },
      { taskTypeId: 'datkom_l3_dijkstra_routing', category: 'Schicht 3', maxPoints: 4, task: generateDijkstraRouting() },
      { taskTypeId: 'datkom_l3_distance_vector', category: 'Schicht 3', maxPoints: 3, task: generateDistanceVector() },
      { taskTypeId: 'datkom_l3_nat_table', category: 'Schicht 3', maxPoints: 3, task: generateNatTable() },
    ];

    try {
      const buf = await compileExamToPdf({
        moduleId: 'datkom',
        moduleLabel: 'Datenkommunikation',
        durationMin: 90,
        includeSolutions: true,
        items,
      });
      expect(buf.subarray(0, 5).toString('utf-8')).toBe('%PDF-');
      expect(buf.length).toBeGreaterThan(5000);
    } catch (err: any) {
      if (String(err?.message).includes('ENOENT')) {
        // pdflatex not installed in this environment
        return;
      }
      throw err;
    }
  }, 25000);
});
