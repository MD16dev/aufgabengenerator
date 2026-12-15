import React from 'react';
import type { WikiDiagramId } from '../data/wiki/types';

interface WikiDiagramProps {
  id: WikiDiagramId;
  caption?: string;
}

/**
 * Crisp, theme-friendly SVG diagrams embedded directly inside Wiki articles.
 * All SVGs use explicit neutral/accent strokes on a clean light card canvas so
 * labels and lines stay sharp in both light and dark mode.
 */
export const WikiDiagram: React.FC<WikiDiagramProps> = ({ id, caption }) => {
  return (
    <figure className="my-4 rounded-xl bg-theme-card border border-theme-border p-3.5 flex flex-col items-center">
      <div className="w-full overflow-x-auto flex justify-center rounded-lg bg-slate-50 p-3 border border-slate-200/80">
        {renderSvg(id)}
      </div>
      {caption && (
        <figcaption className="mt-2.5 text-[11px] text-theme-muted text-center max-w-xl">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

function renderSvg(id: WikiDiagramId): React.ReactNode {
  switch (id) {
    /* 1. OSI / Internet Stack & Encapsulation (SDU/PCI/PDU) */
    case 'osi_encapsulation':
      return (
        <svg viewBox="0 0 640 245" className="w-full max-w-[620px] h-auto">
          <defs>
            <marker id="arr-v" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L8 5 L0 9 Z" fill="#7c3aed" />
            </marker>
            <marker id="arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L8 5 L0 9 Z" fill="#64748b" />
            </marker>
          </defs>
          {/* Left: Sender Stack */}
          <text x="110" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">Sender (Kapselung)</text>
          {[
            { y: 28, lbl: '5. Anwendung', c: '#ede9fe', b: '#7c3aed' },
            { y: 66, lbl: '4. Transport (TCP/UDP)', c: '#e0f2fe', b: '#0284c7' },
            { y: 104, lbl: '3. Vermittlung (IP)', c: '#dcfce7', b: '#16a34a' },
            { y: 142, lbl: '2. Sicherung (Ethernet)', c: '#fef3c7', b: '#d97706' },
            { y: 180, lbl: '1. Bitübertragung', c: '#f1f5f9', b: '#64748b' },
          ].map((l, i) => (
            <g key={i}>
              <rect x="20" y={l.y} width="180" height="30" rx="6" fill={l.c} stroke={l.b} strokeWidth="1.5" />
              <text x="110" y={l.y + 19} textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e293b">{l.lbl}</text>
            </g>
          ))}
          {/* Right: Encapsulated Frame Breakdown */}
          <text x="435" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#475569">PDU-Kapselung (SDU + PCI)</text>
          {/* App data */}
          <rect x="370" y="31" width="130" height="24" rx="4" fill="#ede9fe" stroke="#7c3aed" />
          <text x="435" y="47" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#4c1d95">Nutzdaten (SDU)</text>
          {/* L4 */}
          <rect x="325" y="69" width="45" height="24" rx="4" fill="#bae6fd" stroke="#0284c7" />
          <text x="347" y="85" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0369a1">TCP</text>
          <rect x="370" y="69" width="130" height="24" rx="4" fill="#ede9fe" stroke="#7c3aed" />
          <text x="435" y="85" textAnchor="middle" fontSize="10" fill="#4c1d95">Segment-Payload</text>
          {/* L3 */}
          <rect x="285" y="107" width="40" height="24" rx="4" fill="#bbf7d0" stroke="#16a34a" />
          <text x="305" y="123" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803d">IP</text>
          <rect x="325" y="107" width="175" height="24" rx="4" fill="#e0f2fe" stroke="#0284c7" />
          <text x="412" y="123" textAnchor="middle" fontSize="10" fill="#0369a1">TCP-Segment (IP-SDU)</text>
          {/* L2 */}
          <rect x="240" y="145" width="45" height="24" rx="4" fill="#fde68a" stroke="#d97706" />
          <text x="262" y="161" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400e">MAC</text>
          <rect x="285" y="145" width="215" height="24" rx="4" fill="#dcfce7" stroke="#16a34a" />
          <text x="392" y="161" textAnchor="middle" fontSize="10" fill="#15803d">IP-Paket (Frame-SDU)</text>
          <rect x="500" y="145" width="42" height="24" rx="4" fill="#fde68a" stroke="#d97706" />
          <text x="521" y="161" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400e">CRC</text>
          {/* L1 bits */}
          <rect x="240" y="183" width="302" height="24" rx="4" fill="#f1f5f9" stroke="#64748b" strokeDasharray="4 2" />
          <text x="391" y="199" textAnchor="middle" fontSize="10.5" fontFamily="monospace" fill="#334155">01010101 11001010 ... Bitstrom</text>
          {/* Arrows */}
          <line x1="205" y1="43" x2="365" y2="43" stroke="#94a3b8" strokeDasharray="3 3" markerEnd="url(#arr-g)" />
          <line x1="205" y1="81" x2="320" y2="81" stroke="#94a3b8" strokeDasharray="3 3" markerEnd="url(#arr-g)" />
          <line x1="205" y1="119" x2="280" y2="119" stroke="#94a3b8" strokeDasharray="3 3" markerEnd="url(#arr-g)" />
          <line x1="205" y1="157" x2="235" y2="157" stroke="#94a3b8" strokeDasharray="3 3" markerEnd="url(#arr-g)" />
          {/* Bottom note */}
          <text x="320" y="232" textAnchor="middle" fontSize="10.5" fill="#64748b">
            Vertikale Übergabe am SAP (tatsächlich) · Horizontales Protokoll zwischen Peers (scheinbar)
          </text>
        </svg>
      );

    /* 2. Line Codes Comparison on lecture bit sequence 10110001101 (leitungscodes.pdf) */
    case 'line_codes_compare': {
      const bits = ['1', '0', '1', '1', '0', '0', '0', '1', '1', '0', '1'];
      const bw = 36;
      const initW = 16;
      const xStart = 148;
      const x0 = xStart + initW;
      const tracks: { name: string; yTop: number; yBot: number; init?: number; pts: number[] }[] = [
        // 2 half-bits per bit (22 values), normalized 0 (low / -1), 0.5 (0 in bipolar), 1 (high / +1)
        { name: 'NRZ-L', yTop: 32, yBot: 58, pts: [1, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 1, 1] },
        { name: 'NRZ-M', yTop: 76, yBot: 102, init: 1, pts: [0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 1] },
        { name: 'Bi-Phase-L (Manch.)', yTop: 120, yBot: 146, pts: [1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0] },
        { name: 'Bi-Phase-S', yTop: 164, yBot: 190, init: 0, pts: [1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0] },
        { name: 'DBi-Phase-M', yTop: 208, yBot: 234, init: 0, pts: [0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0] },
        { name: 'AMI (bipolar)', yTop: 252, yBot: 278, pts: [1, 1, 0.5, 0.5, 0, 0, 1, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0, 0, 1, 1, 0.5, 0.5, 0, 0] },
      ];
      return (
        <svg viewBox="0 0 580 295" className="w-full max-w-[580px] h-auto">
          {bits.map((b, i) => (
            <g key={i}>
              <line x1={x0 + i * bw} y1="24" x2={x0 + i * bw} y2="286" stroke="#cbd5e1" strokeDasharray="3 3" />
              <text x={x0 + i * bw + bw / 2} y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">
                {b}
              </text>
            </g>
          ))}
          <line x1={x0 + bits.length * bw} y1="24" x2={x0 + bits.length * bw} y2="286" stroke="#cbd5e1" strokeDasharray="3 3" />
          {tracks.map((tr) => {
            const yOf = (v: number) => tr.yBot - v * (tr.yBot - tr.yTop);
            let d = '';
            let prev: number;
            if (tr.init !== undefined) {
              prev = yOf(tr.init);
              d = `M ${xStart} ${prev} L ${x0} ${prev}`;
            } else {
              prev = yOf(tr.pts[0]);
              d = `M ${x0} ${prev}`;
            }
            for (let i = 0; i < tr.pts.length; i++) {
              const xs = x0 + i * (bw / 2);
              const xe = xs + bw / 2;
              const y = yOf(tr.pts[i]);
              if (y !== prev) d += ` L ${xs} ${y}`;
              d += ` L ${xe} ${y}`;
              prev = y;
            }
            return (
              <g key={tr.name}>
                <text x={xStart - 8} y={(tr.yTop + tr.yBot) / 2 + 4} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#334155">
                  {tr.name}
                </text>
                <line x1={x0} y1={tr.yBot} x2={x0 + bits.length * bw} y2={tr.yBot} stroke="#e2e8f0" />
                <path d={d} fill="none" stroke="#7c3aed" strokeWidth="2.2" strokeLinejoin="round" />
              </g>
            );
          })}
        </svg>
      );
    }

    /* 3. 8-QAM Constellation Diagram (Tutorium 2.4) */
    case 'qam8_constellation': {
      const cx = 170;
      const cy = 125;
      const pts = [
        { x: cx + 48, y: cy, lbl: '000', dx: 0, dy: -12 },
        { x: cx + 96, y: cy, lbl: '001', dx: 0, dy: -12 },
        { x: cx, y: cy - 48, lbl: '010', dx: 18, dy: 4 },
        { x: cx, y: cy - 96, lbl: '011', dx: 18, dy: 4 },
        { x: cx - 48, y: cy, lbl: '100', dx: 0, dy: -12 },
        { x: cx - 96, y: cy, lbl: '101', dx: 0, dy: -12 },
        { x: cx, y: cy + 48, lbl: '110', dx: 18, dy: 4 },
        { x: cx, y: cy + 96, lbl: '111', dx: 18, dy: 4 },
      ];
      return (
        <svg viewBox="0 0 360 250" className="w-full max-w-[360px] h-auto">
          <circle cx={cx} cy={cy} r="48" fill="none" stroke="#cbd5e1" strokeDasharray="4 3" />
          <circle cx={cx} cy={cy} r="96" fill="none" stroke="#cbd5e1" strokeDasharray="4 3" />
          <line x1="40" y1={cy} x2="310" y2={cy} stroke="#64748b" strokeWidth="1.5" />
          <line x1={cx} y1="15" x2={cx} y2="238" stroke="#64748b" strokeWidth="1.5" />
          <text x="316" y={cy + 4} fontSize="12" fontWeight="700" fill="#334155">I (0°)</text>
          <text x={cx + 8} y="22" fontSize="12" fontWeight="700" fill="#334155">Q (90°)</text>
          <text x={cx + 52} y={cy + 15} fontSize="9.5" fill="#64748b">A=0,5</text>
          <text x={cx + 100} y={cy + 15} fontSize="9.5" fill="#64748b">A=1</text>
          {pts.map((p) => (
            <g key={p.lbl}>
              <circle cx={p.x} cy={p.y} r="5.5" fill="#7c3aed" stroke="#ffffff" strokeWidth="1.5" />
              <text x={p.x + p.dx} y={p.y + p.dy} textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="monospace" fill="#4c1d95">
                {p.lbl}
              </text>
            </g>
          ))}
        </svg>
      );
    }

    /* 4. CRC Shift Register for G(x) = x^4 + x + 1 */
    case 'crc_shift_register':
      return (
        <svg viewBox="0 0 560 135" className="w-full max-w-[540px] h-auto">
          <defs>
            <marker id="arr-crc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L8 5 L0 9 Z" fill="#334155" />
            </marker>
          </defs>
          <text x="280" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">
            CRC-Schieberegister für G(x) = x⁴ + x + 1 (10011)
          </text>
          {/* Input */}
          <text x="34" y="74" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">Eingabe</text>
          <line x1="65" y1="70" x2="105" y2="70" stroke="#334155" strokeWidth="1.8" markerEnd="url(#arr-crc)" />
          {/* XOR 0 */}
          <circle cx="120" cy="70" r="13" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.8" />
          <text x="120" y="75" textAnchor="middle" fontSize="14" fontWeight="700" fill="#5b21b6">⊕</text>
          <line x1="133" y1="70" x2="165" y2="70" stroke="#334155" strokeWidth="1.8" markerEnd="url(#arr-crc)" />
          {/* Reg 0 */}
          <rect x="168" y="52" width="46" height="36" rx="6" fill="#f8fafc" stroke="#334155" strokeWidth="1.8" />
          <text x="191" y="75" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">r₀</text>
          <line x1="214" y1="70" x2="244" y2="70" stroke="#334155" strokeWidth="1.8" markerEnd="url(#arr-crc)" />
          {/* XOR 1 (x^1 tap) */}
          <circle cx="260" cy="70" r="13" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.8" />
          <text x="260" y="75" textAnchor="middle" fontSize="14" fontWeight="700" fill="#5b21b6">⊕</text>
          <line x1="273" y1="70" x2="302" y2="70" stroke="#334155" strokeWidth="1.8" markerEnd="url(#arr-crc)" />
          {/* Reg 1, 2, 3 */}
          {[
            { x: 305, lbl: 'r₁' },
            { x: 375, lbl: 'r₂' },
            { x: 445, lbl: 'r₃' },
          ].map((r, i) => (
            <g key={r.lbl}>
              <rect x={r.x} y="52" width="46" height="36" rx="6" fill="#f8fafc" stroke="#334155" strokeWidth="1.8" />
              <text x={r.x + 23} y="75" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">{r.lbl}</text>
              {i < 2 && <line x1={r.x + 46} y1="70" x2={r.x + 67} y2="70" stroke="#334155" strokeWidth="1.8" markerEnd="url(#arr-crc)" />}
            </g>
          ))}
          {/* Feedback path from r3 to XOR0 and XOR1 */}
          <path d="M 491 70 L 520 70 L 520 115 L 120 115 L 120 86" fill="none" stroke="#7c3aed" strokeWidth="1.8" markerEnd="url(#arr-crc)" />
          <line x1="260" y1="115" x2="260" y2="86" stroke="#7c3aed" strokeWidth="1.8" markerEnd="url(#arr-crc)" />
          <text x="320" y="130" textAnchor="middle" fontSize="10" fill="#64748b">
            Rückkopplung an den Stellen x⁰ und x¹ — nach dem letzten Bit steht die 4-Bit-CRC direkt in (r₃, r₂, r₁, r₀)
          </text>
        </svg>
      );

    /* 5. ARQ Stop-and-Wait vs Sliding Window Timeline */
    case 'arq_timeline':
      return (
        <svg viewBox="0 0 600 185" className="w-full max-w-[580px] h-auto">
          {/* Left: Stop-and-Wait */}
          <text x="140" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">Stop-and-Wait (W = 1)</text>
          <line x1="55" y1="28" x2="55" y2="170" stroke="#475569" strokeWidth="2" />
          <line x1="225" y1="28" x2="225" y2="170" stroke="#475569" strokeWidth="2" />
          <text x="55" y="182" textAnchor="middle" fontSize="10.5" fill="#64748b">Sender</text>
          <text x="225" y="182" textAnchor="middle" fontSize="10.5" fill="#64748b">Empfänger</text>
          {/* Frame 0 */}
          <polygon points="55,36 225,74 225,92 55,54" fill="#c4b5fd" stroke="#7c3aed" strokeWidth="1.2" />
          <text x="140" y="68" textAnchor="middle" fontSize="10" fontWeight="700" fill="#4c1d95">F0 (t_S)</text>
          {/* Idle gap */}
          <text x="30" y="96" textAnchor="middle" fontSize="9.5" fill="#d97706" fontWeight="700">Leerlauf</text>
          {/* ACK 0 */}
          <line x1="225" y1="94" x2="55" y2="132" stroke="#16a34a" strokeWidth="2" strokeDasharray="4 2" />
          <text x="145" y="124" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803d">ACK 0</text>
          {/* Frame 1 */}
          <polygon points="55,134 225,172 225,172 55,152" fill="#c4b5fd" stroke="#7c3aed" strokeWidth="1.2" />

          {/* Right: Sliding Window (Pipelining) */}
          <text x="450" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">Sliding Window (W = 4)</text>
          <line x1="365" y1="28" x2="365" y2="170" stroke="#475569" strokeWidth="2" />
          <line x1="535" y1="28" x2="535" y2="170" stroke="#475569" strokeWidth="2" />
          <text x="365" y="182" textAnchor="middle" fontSize="10.5" fill="#64748b">Sender</text>
          <text x="535" y="182" textAnchor="middle" fontSize="10.5" fill="#64748b">Empfänger</text>
          {[0, 1, 2, 3].map((k) => {
            const y = 36 + k * 20;
            return (
              <g key={k}>
                <polygon points={`365,${y} 535,${y + 36} 535,${y + 52} 365,${y + 16}`} fill="#bae6fd" stroke="#0284c7" strokeWidth="1.2" />
                <text x="450" y={y + 28} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0369a1">F{k}</text>
              </g>
            );
          })}
          <line x1="535" y1="88" x2="365" y2="124" stroke="#16a34a" strokeWidth="2" strokeDasharray="4 2" />
          <text x="435" y="138" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#15803d">ACK 0 (Pipelining!)</text>
        </svg>
      );

    /* 6. ALOHA vs Slotted ALOHA Vulnerability Window */
    case 'aloha_vulnerability':
      return (
        <svg viewBox="0 0 560 155" className="w-full max-w-[540px] h-auto">
          {/* Pure ALOHA */}
          <text x="15" y="20" fontSize="11.5" fontWeight="700" fill="#1e293b">Pure ALOHA — Verwundbarkeitsfenster = 2T</text>
          <rect x="130" y="30" width="240" height="36" rx="5" fill="#fee2e2" stroke="#ef4444" strokeDasharray="4 2" />
          <rect x="250" y="34" width="120" height="28" rx="4" fill="#7c3aed" />
          <text x="310" y="52" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">Eigener Rahmen (T)</text>
          <text x="190" y="52" textAnchor="middle" fontSize="10" fontWeight="600" fill="#b91c1c">t₀ − T … t₀</text>
          <text x="450" y="52" fontSize="10.5" fontWeight="700" fill="#b91c1c">S_max ≈ 18,4%</text>

          {/* Slotted ALOHA */}
          <text x="15" y="96" fontSize="11.5" fontWeight="700" fill="#1e293b">Slotted ALOHA — Verwundbarkeitsfenster = 1T (halbiert!)</text>
          {[130, 250, 370].map((x) => (
            <line key={x} x1={x} y1="104" x2={x} y2="146" stroke="#64748b" strokeDasharray="3 3" />
          ))}
          <rect x="250" y="108" width="120" height="30" rx="4" fill="#0284c7" />
          <text x="310" y="127" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#ffffff">Slot T</text>
          <text x="450" y="127" fontSize="10.5" fontWeight="700" fill="#0369a1">S_max ≈ 36,8%</text>
        </svg>
      );

    /* 7. STP Switch Network with Root, RP, DP, BL */
    case 'stp_topology':
      return (
        <svg viewBox="0 0 540 190" className="w-full max-w-[520px] h-auto">
          {/* Edges */}
          <line x1="270" y1="38" x2="110" y2="115" stroke="#16a34a" strokeWidth="3" />
          <line x1="270" y1="38" x2="430" y2="115" stroke="#16a34a" strokeWidth="3" />
          <line x1="110" y1="115" x2="430" y2="115" stroke="#ef4444" strokeWidth="2.5" strokeDasharray="6 4" />
          {/* Edge cost labels */}
          <rect x="158" y="62" width="60" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1" />
          <text x="188" y="75" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">1G (4)</text>
          <rect x="322" y="62" width="66" height="18" rx="4" fill="#ffffff" stroke="#cbd5e1" />
          <text x="355" y="75" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">100M (19)</text>
          <rect x="236" y="106" width="68" height="18" rx="4" fill="#ffffff" stroke="#fca5a5" />
          <text x="270" y="119" textAnchor="middle" fontSize="10" fontWeight="700" fill="#b91c1c">100M (19)</text>
          {/* Port Role Badges */}
          <text x="234" y="60" fontSize="10" fontWeight="800" fill="#15803d">DP</text>
          <text x="296" y="60" fontSize="10" fontWeight="800" fill="#15803d">DP</text>
          <text x="136" y="98" fontSize="10" fontWeight="800" fill="#0369a1">RP</text>
          <text x="394" y="98" fontSize="10" fontWeight="800" fill="#0369a1">RP</text>
          <text x="156" y="132" fontSize="10" fontWeight="800" fill="#15803d">DP</text>
          <text x="372" y="132" fontSize="10" fontWeight="800" fill="#dc2626">BL ✕</text>
          {/* Switches */}
          <rect x="215" y="14" width="110" height="36" rx="8" fill="#7c3aed" />
          <text x="270" y="31" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff">S1 (Root)</text>
          <text x="270" y="44" textAnchor="middle" fontSize="9.5" fill="#ede9fe">Kosten: 0</text>
          <rect x="55" y="100" width="100" height="38" rx="8" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
          <text x="105" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">S2</text>
          <text x="105" y="131" textAnchor="middle" fontSize="9.5" fill="#475569">Root-Kosten: 4</text>
          <rect x="385" y="100" width="100" height="38" rx="8" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
          <text x="435" y="118" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">S3</text>
          <text x="435" y="131" textAnchor="middle" fontSize="9.5" fill="#475569">Root-Kosten: 19</text>
          <text x="270" y="176" textAnchor="middle" fontSize="10" fill="#64748b">
            S2 (Kosten 4) gewinnt DP gegen S3 (Kosten 19) → S3 blockiert (BL) und verhindert die Schleife
          </text>
        </svg>
      );

    /* 8. 32-Bit IPv4 Header Layout */
    case 'ipv4_header': {
      const x0 = 20;
      const w = 560; // 32 bits -> 17.5 px/bit
      const bw = w / 32;
      const rowH = 32;
      const rows = [
        [
          { bits: 4, lbl: 'Ver (4)', c: '#ede9fe' },
          { bits: 4, lbl: 'IHL', c: '#ede9fe' },
          { bits: 8, lbl: 'Type of Service / DSCP', c: '#f1f5f9' },
          { bits: 16, lbl: 'Total Length (Byte)', c: '#e0f2fe' },
        ],
        [
          { bits: 16, lbl: 'Identification', c: '#fef3c7' },
          { bits: 3, lbl: 'Flags', c: '#fde68a' },
          { bits: 13, lbl: 'Fragment Offset (× 8 Byte)', c: '#fef3c7' },
        ],
        [
          { bits: 8, lbl: 'TTL (Byte 8)', c: '#dcfce7' },
          { bits: 8, lbl: 'Protocol (Byte 9)', c: '#dcfce7' },
          { bits: 16, lbl: 'Header Checksum', c: '#f1f5f9' },
        ],
        [{ bits: 32, lbl: 'Source IP Address (Bytes 12–15)', c: '#e0e7ff' }],
        [{ bits: 32, lbl: 'Destination IP Address (Bytes 16–19)', c: '#e0e7ff' }],
      ];
      return (
        <svg viewBox="0 0 600 190" className="w-full max-w-[580px] h-auto">
          <text x={x0} y="14" fontSize="10" fill="#64748b">0</text>
          <text x={x0 + 8 * bw} y="14" fontSize="10" fill="#64748b">8</text>
          <text x={x0 + 16 * bw} y="14" fontSize="10" fill="#64748b">16</text>
          <text x={x0 + 32 * bw - 14} y="14" fontSize="10" fill="#64748b">31</text>
          {rows.map((cells, rIdx) => {
            let curX = x0;
            const y = 22 + rIdx * rowH;
            return (
              <g key={rIdx}>
                {cells.map((cell, cIdx) => {
                  const cw = cell.bits * bw;
                  const rx = curX;
                  curX += cw;
                  return (
                    <g key={cIdx}>
                      <rect x={rx} y={y} width={cw} height={rowH} fill={cell.c} stroke="#475569" strokeWidth="1.2" />
                      <text x={rx + cw / 2} y={y + 20} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0f172a">
                        {cell.lbl}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      );
    }

    /* 9. NAT / NAPT Translation Diagram */
    case 'nat_diagram':
      return (
        <svg viewBox="0 0 580 140" className="w-full max-w-[560px] h-auto">
          <rect x="14" y="34" width="136" height="66" rx="8" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />
          <text x="82" y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e293b">Privates LAN</text>
          <text x="82" y="74" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#475569">172.16.1.52:3035</text>
          <text x="82" y="90" textAnchor="middle" fontSize="9.5" fill="#64748b">(RFC 1918)</text>

          <line x1="150" y1="67" x2="210" y2="67" stroke="#7c3aed" strokeWidth="2.5" />
          <rect x="210" y="22" width="160" height="90" rx="10" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
          <text x="290" y="44" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#4c1d95">NAT-Router</text>
          <text x="290" y="63" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#334155">172.16.1.52:3035</text>
          <text x="290" y="79" textAnchor="middle" fontSize="10" fontWeight="700" fill="#7c3aed">↕ Tabelle ↕</text>
          <text x="290" y="97" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fill="#334155">217.160.6.10:3036</text>

          <line x1="370" y1="67" x2="430" y2="67" stroke="#0284c7" strokeWidth="2.5" />
          <rect x="430" y="34" width="136" height="66" rx="8" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.5" />
          <text x="498" y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">Internet-Server</text>
          <text x="498" y="74" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#0c4a6e">137.226.19.157:80</text>
          <text x="498" y="90" textAnchor="middle" fontSize="9.5" fill="#0369a1">sieht 217.160.6.10</text>
        </svg>
      );

    /* 10. TCP Three-Way Handshake + Data */
    case 'tcp_handshake':
      return (
        <svg viewBox="0 0 540 205" className="w-full max-w-[520px] h-auto">
          <defs>
            <marker id="arr-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L8 5 L0 9 Z" fill="#7c3aed" />
            </marker>
            <marker id="arr-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0 1 L8 5 L0 9 Z" fill="#0284c7" />
            </marker>
          </defs>
          <text x="110" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">Client (ISN = x)</text>
          <text x="430" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">Server (ISN = y)</text>
          <line x1="110" y1="26" x2="110" y2="192" stroke="#475569" strokeWidth="2" />
          <line x1="430" y1="26" x2="430" y2="192" stroke="#475569" strokeWidth="2" />
          {/* 1. SYN */}
          <line x1="110" y1="40" x2="424" y2="68" stroke="#7c3aed" strokeWidth="2" markerEnd="url(#arr-t)" />
          <text x="270" y="48" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#5b21b6">1. SYN, SEQ = x</text>
          <text x="58" y="45" textAnchor="middle" fontSize="9" fill="#64748b">SYN_SENT</text>
          {/* 2. SYN+ACK */}
          <line x1="430" y1="78" x2="116" y2="106" stroke="#0284c7" strokeWidth="2" markerEnd="url(#arr-b)" />
          <text x="270" y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0369a1">2. SYN+ACK, SEQ = y, ACK = x + 1</text>
          <text x="485" y="80" textAnchor="middle" fontSize="9" fill="#64748b">SYN_RCVD</text>
          {/* 3. ACK */}
          <line x1="110" y1="116" x2="424" y2="144" stroke="#7c3aed" strokeWidth="2" markerEnd="url(#arr-t)" />
          <text x="270" y="126" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#5b21b6">3. ACK, SEQ = x + 1, ACK = y + 1</text>
          <text x="54" y="122" textAnchor="middle" fontSize="9" fontWeight="700" fill="#15803d">ESTABLISHED</text>
          {/* 4. Data */}
          <line x1="110" y1="156" x2="424" y2="184" stroke="#16a34a" strokeWidth="2" markerEnd="url(#arr-b)" />
          <text x="270" y="166" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#15803d">4. Daten (L Byte), SEQ = x + 1 → Server ACK = x + 1 + L</text>
        </svg>
      );

    /* 11. TCP Sliding Window Receiver Buffer Pointers */
    case 'tcp_sliding_window':
      return (
        <svg viewBox="0 0 560 135" className="w-full max-w-[540px] h-auto">
          <text x="280" y="18" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1e293b">
            Empfängerpuffer (RcvBuffer) &amp; Advertised Window (rwnd)
          </text>
          {/* Buffer bar */}
          <rect x="40" y="42" width="120" height="38" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          <text x="100" y="65" textAnchor="middle" fontSize="10" fontWeight="600" fill="#475569">Gelesen</text>
          <rect x="160" y="42" width="170" height="38" fill="#fde68a" stroke="#d97706" strokeWidth="1.5" />
          <text x="245" y="65" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400e">Gepuffert (ungelesen)</text>
          <rect x="330" y="42" width="190" height="38" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <text x="425" y="65" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803d">Frei = rwnd</text>
          {/* Pointer labels */}
          <line x1="160" y1="80" x2="160" y2="104" stroke="#334155" strokeWidth="1.5" />
          <text x="160" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">LastByteRead</text>
          <line x1="330" y1="80" x2="330" y2="104" stroke="#334155" strokeWidth="1.5" />
          <text x="330" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">LastByteRcvd</text>
          <line x1="520" y1="80" x2="520" y2="104" stroke="#16a34a" strokeWidth="1.5" />
          <text x="515" y="118" textAnchor="middle" fontSize="10" fontWeight="700" fill="#15803d">Pufferende</text>
        </svg>
      );

    /* 12. AVL Right Rotation */
    case 'avl_rotations':
      return (
        <svg viewBox="0 0 540 155" className="w-full max-w-[520px] h-auto">
          {/* Before */}
          <text x="120" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#b91c1c">Vor Rechtsrotation (bf = +2)</text>
          <line x1="150" y1="45" x2="105" y2="85" stroke="#475569" strokeWidth="2" />
          <line x1="105" y1="85" x2="65" y2="128" stroke="#475569" strokeWidth="2" />
          <circle cx="150" cy="45" r="16" fill="#fee2e2" stroke="#dc2626" strokeWidth="2" />
          <text x="150" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="#991b1b">z</text>
          <circle cx="105" cy="85" r="16" fill="#ede9fe" stroke="#7c3aed" strokeWidth="2" />
          <text x="105" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4c1d95">y</text>
          <circle cx="65" cy="128" r="16" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
          <text x="65" y="133" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">x</text>

          {/* Arrow */}
          <text x="270" y="88" textAnchor="middle" fontSize="22" fontWeight="700" fill="#7c3aed">→</text>
          <text x="270" y="106" textAnchor="middle" fontSize="10" fontWeight="600" fill="#64748b">rotateRight(z)</text>

          {/* After */}
          <text x="415" y="18" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#15803d">Nach Rotation (balanciert)</text>
          <line x1="415" y1="52" x2="365" y2="108" stroke="#475569" strokeWidth="2" />
          <line x1="415" y1="52" x2="465" y2="108" stroke="#475569" strokeWidth="2" />
          <circle cx="415" cy="52" r="16" fill="#dcfce7" stroke="#16a34a" strokeWidth="2" />
          <text x="415" y="57" textAnchor="middle" fontSize="11" fontWeight="700" fill="#14532d">y</text>
          <circle cx="365" cy="108" r="16" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
          <text x="365" y="113" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">x</text>
          <circle cx="465" cy="108" r="16" fill="#f8fafc" stroke="#334155" strokeWidth="2" />
          <text x="465" y="113" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0f172a">z</text>
        </svg>
      );

    /* 13. Virtual Memory Paging / MMU */
    case 'paging_mmu':
      return (
        <svg viewBox="0 0 560 150" className="w-full max-w-[540px] h-auto">
          <text x="115" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">Virtuelle Adresse</text>
          <rect x="25" y="28" width="90" height="32" rx="4" fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.5" />
          <text x="70" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#4c1d95">VPN</text>
          <rect x="115" y="28" width="90" height="32" rx="4" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <text x="160" y="48" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803d">Offset</text>

          {/* Page table */}
          <rect x="245" y="22" width="115" height="90" rx="8" fill="#f8fafc" stroke="#475569" strokeWidth="1.5" />
          <text x="302" y="40" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e293b">Seitentabelle</text>
          <line x1="245" y1="48" x2="360" y2="48" stroke="#cbd5e1" />
          <text x="302" y="66" textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#475569">VPN → PFN | V</text>
          <rect x="253" y="74" width="99" height="24" rx="4" fill="#e0f2fe" stroke="#0284c7" />
          <text x="302" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="monospace" fill="#0369a1">0x2 → 0x7 | 1</text>

          {/* Physical address */}
          <text x="465" y="20" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">Physische Adresse</text>
          <rect x="390" y="96" width="80" height="32" rx="4" fill="#bae6fd" stroke="#0284c7" strokeWidth="1.5" />
          <text x="430" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0369a1">PFN</text>
          <rect x="470" y="96" width="80" height="32" rx="4" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
          <text x="510" y="116" textAnchor="middle" fontSize="11" fontWeight="700" fill="#15803d">Offset</text>

          {/* Arrows */}
          <path d="M 70 60 L 70 86 L 245 86" fill="none" stroke="#7c3aed" strokeWidth="2" />
          <path d="M 360 86 L 430 86 L 430 96" fill="none" stroke="#0284c7" strokeWidth="2" />
          <path d="M 160 60 L 160 138 L 510 138 L 510 128" fill="none" stroke="#16a34a" strokeWidth="2" strokeDasharray="4 2" />
        </svg>
      );
  }
}

export default WikiDiagram;
