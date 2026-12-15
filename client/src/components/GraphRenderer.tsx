import React from 'react';
import type { GraphJSON } from '../types';

interface GraphRendererProps {
  graph: GraphJSON;
  width?: number;
  height?: number;
  className?: string;
  /** Optional set of highlighted edges (e.g. the current path / MST edges). */
  highlightEdges?: { from: string; to: string }[];
  /** Optional set of highlighted vertices (e.g. visited). */
  highlightVertices?: string[];
}

/**
 * Renders a (directed) graph as SVG, mimicking the TikZ look of the official
 * exercisegenerator. Vertices are circles with letter labels; edges are lines
 * (with arrowheads for directed graphs) and optional weight labels.
 *
 * Layout: if `graph.layout` is provided (normalized 0..1 coords) it is used;
 * otherwise vertices are placed on a circle. This keeps rendering deterministic
 * and avoids a force-layout dependency.
 */
export const GraphRenderer: React.FC<GraphRendererProps> = ({
  graph,
  width = 520,
  height = 420,
  className,
  highlightEdges = [],
  highlightVertices = [],
}) => {
  const isBox = graph.nodeShape === 'box';
  const pad = isBox ? 56 : 40;
  const effectiveHeight = isBox ? Math.min(height, 150) : height;
  const coords: Record<string, { x: number; y: number }> = {};

  if (graph.layout && graph.layout.length === graph.vertices.length) {
    for (const p of graph.layout) {
      coords[p.vertex] = {
        x: pad + p.x * (width - 2 * pad),
        y: pad + p.y * (effectiveHeight - 2 * pad),
      };
    }
  } else {
    const n = graph.vertices.length;
    graph.vertices.forEach((v, i) => {
      const angle = (2 * Math.PI * i) / Math.max(1, n) - Math.PI / 2;
      coords[v] = {
        x: width / 2 + (width / 2 - pad) * Math.cos(angle),
        y: effectiveHeight / 2 + (effectiveHeight / 2 - pad) * Math.sin(angle),
      };
    });
  }

  const boxHalfW = (label: string) => Math.max(38, label.length * 4.4 + 14);
  const boxHalfH = 18;

  const isHiEdge = (a: string, b: string) =>
    highlightEdges.some(
      (e) =>
        (e.from === a && e.to === b) || (!graph.directed && e.from === b && e.to === a),
    );
  const isHiVert = (v: string) => highlightVertices.includes(v);

  const edgeKey = (a: string, b: string) => (graph.directed ? `${a}->${b}` : [a, b].sort().join('-'));
  const drawn = new Set<string>();

  // Detect bidirectional pairs (a->b AND b->a) so we can curve them apart
  // instead of drawing two identical straight lines on top of each other.
  const hasReverse = (a: string, b: string) =>
    graph.edges.some((e) => e.from === b && e.to === a);

  // --- Pre-compute every edge's geometry + a raw label position. ---
  // Two different edges can share the same midpoint (e.g. a->c and c->a, or two
  // edges that cross at the centre). A naive perpendicular offset would then
  // place both weight labels on the exact same spot. We therefore collect all
  // raw label positions first and run a small collision-resolution pass that
  // pushes overlapping labels apart along their perpendicular direction.
  interface EdgeGeom {
    e: { from: string; to: string; weight?: number; label?: string };
    idx: number;
    a: { x: number; y: number };
    b: { x: number; y: number };
    x1: number; y1: number; x2: number; y2: number;
    hi: boolean;
    bidirectional: boolean;
    bowSide: number;
    bow: number;
    mx: number; my: number;
    px: number; py: number;
    lx: number; ly: number;
    angleDeg: number;
  }
  const geoms: EdgeGeom[] = [];
  graph.edges.forEach((e, idx) => {
    const k = edgeKey(e.from, e.to);
    if (drawn.has(k)) return;
    drawn.add(k);
    const a = coords[e.from];
    const b = coords[e.to];
    if (!a || !b) return;
    const hi = isHiEdge(e.from, e.to);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const r = 18;
    const clipOffset = (label: string, ux: number, uy: number) => {
      if (!isBox) return r;
      const hw = boxHalfW(label);
      const hh = boxHalfH;
      const tx = Math.abs(ux) > 1e-6 ? hw / Math.abs(ux) : Infinity;
      const ty = Math.abs(uy) > 1e-6 ? hh / Math.abs(uy) : Infinity;
      return Math.min(tx, ty);
    };
    const offA = clipOffset(e.from, dx / len, dy / len);
    const offB = clipOffset(e.to, dx / len, dy / len);
    const x1 = a.x + (dx / len) * offA;
    const y1 = a.y + (dy / len) * offA;
    const x2 = b.x - (dx / len) * offB;
    const y2 = b.y - (dy / len) * offB;
    const bidirectional = graph.directed && hasReverse(e.from, e.to);
    const bowSide = bidirectional && edgeKey(e.from, e.to) < edgeKey(e.to, e.from) ? 1 : -1;
    const bow = bidirectional ? 26 : 0;
    const px = -dy / len;
    const py = dx / len;
    const mx = (x1 + x2) / 2 + px * bow * bowSide;
    const my = (y1 + y2) / 2 + py * bow * bowSide;

    // For clean straight undirected/chain edges, center the label right on the edge
    // (like Zusatzaufgaben.pdf Aufgabe 7.1 & 6.1). For directed graphs with crossing edges,
    // keep the 38% offset so bidirectional arrows stay readable.
    const t = bow === 0 && (!graph.directed || isBox) ? 0.5 : 0.38;
    const mt = 1 - t;
    const kx = bow === 0
      ? x1 + (x2 - x1) * t
      : mt * mt * x1 + 2 * mt * t * mx + t * t * x2;
    const ky = bow === 0
      ? y1 + (y2 - y1) * t
      : mt * mt * y1 + 2 * mt * t * my + t * t * y2;

    const lx = isBox ? kx : bow === 0 && !graph.directed ? kx : kx + px * (bow === 0 ? 12 : 6) * bowSide;
    const ly = isBox ? ky - 14 : bow === 0 && !graph.directed ? ky : ky + py * (bow === 0 ? 12 : 6) * bowSide - 2;
    geoms.push({ e, idx, a, b, x1, y1, x2, y2, hi, bidirectional, bowSide, bow, mx, my, px, py, lx, ly, angleDeg });
  });

  // Detect straight edges that lie on the same line and overlap (e.g. two
  // different vertex pairs that happen to be collinear in the layout, or a
  // bidirectional pair in an undirected graph). Drawing them as straight lines
  // puts them exactly on top of each other, so we bow one of them apart.
  const distPointToSeg = (px: number, py: number, ax: number, ay: number, bx: number, by: number) => {
    const dx = bx - ax, dy = by - ay;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return Math.hypot(px - ax, py - ay);
    let t = ((px - ax) * dx + (py - ay) * dy) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  };
  // Assign a bow to collinear-overlapping straight edges. We process pairs and
  // give each edge in the cluster an alternating bow direction/magnitude.
  const collinearGroups: EdgeGeom[][] = [];
  for (let i = 0; i < geoms.length; i++) {
    for (let j = i + 1; j < geoms.length; j++) {
      const g1 = geoms[i];
      const g2 = geoms[j];
      if (g1.bow > 0 || g2.bow > 0) continue; // already bowed (bidir)
      const ma = { x: (g1.x1 + g1.x2) / 2, y: (g1.y1 + g1.y2) / 2 };
      const mb = { x: (g2.x1 + g2.x2) / 2, y: (g2.y1 + g2.y2) / 2 };
      const d1 = distPointToSeg(ma.x, ma.y, g2.x1, g2.y1, g2.x2, g2.y2);
      const d2 = distPointToSeg(mb.x, mb.y, g1.x1, g1.y1, g1.x2, g1.y2);
      if (d1 < 6 && d2 < 6) {
        // These two overlap on the same line. Put them in a group.
        let grp = collinearGroups.find((g) => g.includes(g1) || g.includes(g2));
        if (!grp) { grp = []; collinearGroups.push(grp); }
        if (!grp.includes(g1)) grp.push(g1);
        if (!grp.includes(g2)) grp.push(g2);
      }
    }
  }
  // Bow each group's edges apart with alternating sides and increasing magnitude.
  collinearGroups.forEach((grp) => {
    grp.forEach((g, k) => {
      g.bow = 22 + k * 10;
      g.bowSide = k % 2 === 0 ? 1 : -1;
      g.mx = (g.x1 + g.x2) / 2 + g.px * g.bow * g.bowSide;
      g.my = (g.y1 + g.y2) / 2 + g.py * g.bow * g.bowSide;
      
      const t = 0.38;
      const mt = 1 - t;
      const kx = mt * mt * g.x1 + 2 * mt * t * g.mx + t * t * g.x2;
      const ky = mt * mt * g.y1 + 2 * mt * t * g.my + t * t * g.y2;
      
      g.lx = kx + g.px * 6 * g.bowSide;
      g.ly = ky + g.py * 6 * g.bowSide - 2;
    });
  });

  // Collision resolution: nudge labels apart and away from vertices so every
  // weight number is clearly readable and unambiguously belongs to its edge.
  const MIN_DIST = 28; // comfortable gap between two weight labels
  const VERTEX_R = 18; // vertex circle radius
  const MARGIN = 14; // keep labels inside the canvas
  const vertexPts = graph.vertices.map((v) => coords[v]).filter(Boolean);
  for (let iter = 0; iter < 60; iter++) {
    let moved = false;
    // 1) Separate overlapping weight labels.
    for (let i = 0; i < geoms.length; i++) {
      for (let j = i + 1; j < geoms.length; j++) {
        const g1 = geoms[i];
        const g2 = geoms[j];
        if (g1.e.weight === undefined || g2.e.weight === undefined) continue;
        const ddx = g2.lx - g1.lx;
        const ddy = g2.ly - g1.ly;
        const d = Math.hypot(ddx, ddy);
        if (d < MIN_DIST && d > 0.001) {
          const ux = ddx / d;
          const uy = ddy / d;
          const push = (MIN_DIST - d) / 2 + 0.5;
          g1.lx -= ux * push; g1.ly -= uy * push;
          g2.lx += ux * push; g2.ly += uy * push;
          moved = true;
        } else if (d <= 0.001) {
          g2.lx += g2.px * MIN_DIST * g2.bowSide;
          g2.ly += g2.py * MIN_DIST * g2.bowSide;
          moved = true;
        }
      }
    }
    // 2) Push labels out of any vertex circle (so a number is never hidden
    //    behind a node, and it's clear which edge it belongs to).
    for (const g of geoms) {
      if (g.e.weight === undefined) continue;
      for (const v of vertexPts) {
        const ddx = g.lx - v.x;
        const ddy = g.ly - v.y;
        const d = Math.hypot(ddx, ddy);
        const minD = VERTEX_R + 8;
        if (d < minD) {
          if (d < 0.001) {
            g.lx += g.px * minD * g.bowSide;
            g.ly += g.py * minD * g.bowSide;
          } else {
            const push = minD - d + 0.5;
            g.lx += (ddx / d) * push;
            g.ly += (ddy / d) * push;
          }
          moved = true;
        }
      }
    }
    // 3) Keep labels inside the canvas.
    for (const g of geoms) {
      if (g.e.weight === undefined) continue;
      const nx = Math.max(MARGIN, Math.min(width - MARGIN, g.lx));
      const ny = Math.max(MARGIN, Math.min(effectiveHeight - MARGIN, g.ly));
      if (nx !== g.lx || ny !== g.ly) { g.lx = nx; g.ly = ny; moved = true; }
    }
    if (!moved) break;
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${effectiveHeight}`}
      width="100%"
      className={className}
      style={{ maxWidth: width }}
      role="img"
      aria-label="Graph"
    >
      <defs>
        <marker
          id="graph-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#475569" />
        </marker>
        <marker
          id="graph-arrow-hi"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#10b981" />
        </marker>
      </defs>

      {geoms.map((g) => {
        const { e, idx, a, x1, y1, x2, y2, hi, bow, mx, my, lx, ly, angleDeg } = g;
        const stroke = hi ? '#10b981' : '#94a3b8';
        const strokeW = hi ? 3 : 2;
        const arrow = hi ? 'graph-arrow-hi' : 'graph-arrow';

        // Self-loop: draw a small loop above the vertex.
        if (e.from === e.to) {
          const c = a;
          const loopR = 14;
          const cx = c.x;
          const cy = c.y - 18 - loopR;
          return (
            <g key={idx}>
              <path
                d={`M ${cx - loopR} ${c.y - 18} A ${loopR} ${loopR} 0 1 1 ${cx + loopR} ${c.y - 18}`}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeW}
                markerEnd={graph.directed ? `url(#${arrow})` : undefined}
              />
              {(e.label !== undefined || e.weight !== undefined) && (() => {
                const labelStr = e.label !== undefined ? e.label : String(e.weight);
                const bgWidth = labelStr.length * 6.8 + 12;
                const bgHeight = 17;
                const lx = cx;
                const ly = cy - loopR - 8;
                return (
                  <g>
                    <rect
                      x={lx - bgWidth / 2}
                      y={ly - bgHeight / 2 - 2}
                      width={bgWidth}
                      height={bgHeight}
                      rx="4"
                      fill="#ffffff"
                      stroke={hi ? '#10b981' : '#cbd5e1'}
                      strokeWidth="1"
                    />
                    <text
                      x={lx}
                      y={ly + 3}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="bold"
                      fill={hi ? '#047857' : '#475569'}
                    >
                      {labelStr}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        }

        return (
          <g key={idx}>
            {bow === 0 ? (
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={stroke}
                strokeWidth={strokeW}
                markerEnd={graph.directed ? `url(#${arrow})` : undefined}
              />
            ) : (
              <path
                d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeW}
                markerEnd={graph.directed ? `url(#${arrow})` : undefined}
              />
            )}
            {(e.label !== undefined || e.weight !== undefined) && (() => {
              const labelStr = e.label !== undefined ? e.label : String(e.weight);
              const hasArrow = graph.directed && !isBox;
              const bgWidth = labelStr.length * 6.6 + (hasArrow ? 18 : 10);
              const bgHeight = 17;
              return (
                <g>
                  <rect
                    x={lx - bgWidth / 2}
                    y={ly - bgHeight / 2 - 2}
                    width={bgWidth}
                    height={bgHeight}
                    rx="3"
                    fill="#ffffff"
                    stroke={isBox ? 'none' : hi ? '#10b981' : '#e2e8f0'}
                    strokeWidth={isBox ? 0 : 1}
                  />
                  <text
                    x={hasArrow ? lx - 4 : lx}
                    y={ly + 3}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={hi ? '#047857' : '#1e293b'}
                  >
                    {labelStr}
                  </text>
                  {hasArrow && (
                    <path
                      d="M -3.5 -2.5 L 2.5 0 L -3.5 2.5 Z"
                      fill={hi ? '#047857' : '#475569'}
                      transform={`translate(${lx + labelStr.length * 3.4 + 4}, ${ly - 1}) rotate(${angleDeg})`}
                    />
                  )}
                </g>
              );
            })()}
          </g>
        );
      })}

      {graph.vertices.map((v) => {
        const c = coords[v];
        if (!c) return null;
        const hi = isHiVert(v);
        if (isBox) {
          const hw = boxHalfW(v);
          const hh = boxHalfH;
          return (
            <g key={v}>
              <rect
                x={c.x - hw}
                y={c.y - hh}
                width={hw * 2}
                height={hh * 2}
                rx="4"
                fill={hi ? '#10b981' : '#ffffff'}
                stroke={hi ? '#059669' : '#334155'}
                strokeWidth={2}
              />
              <text
                x={c.x}
                y={c.y + 4.5}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={hi ? '#ffffff' : '#0f172a'}
              >
                {v}
              </text>
            </g>
          );
        }
        return (
          <g key={v}>
            <circle
              cx={c.x}
              cy={c.y}
              r={18}
              fill={hi ? '#10b981' : '#ffffff'}
              stroke={hi ? '#059669' : '#334155'}
              strokeWidth={2.2}
            />
            <text
              x={c.x}
              y={c.y + 4.5}
              textAnchor="middle"
              fontSize={v.length > 2 ? '11' : '14'}
              fontWeight="bold"
              fill={hi ? '#ffffff' : '#0f172a'}
            >
              {v}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default GraphRenderer;
