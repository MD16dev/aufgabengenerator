import React from 'react';
import { InlineMath, BlockMath } from 'react-katex';

interface MathRendererProps {
  math: string;
  block?: boolean;
}

export const MathRenderer: React.FC<MathRendererProps> = ({ math, block = false }) => {
  if (block) {
    return (
      <div className="w-full min-w-0 overflow-x-auto py-2">
        <BlockMath math={math} />
      </div>
    );
  }
  return <InlineMath math={math} />;
};

type InlineToken =
  | { kind: 'math'; content: string }
  | { kind: 'code'; content: string };

const TOKEN_START = '\uE000';
const TOKEN_END = '\uE001';
const TOKEN_RE = /\uE000(\d+)\uE001/g;

/**
 * Extracts inline `$...$` math and `` `...` `` code spans into opaque placeholders
 * in a single left-to-right pass so Markdown `**...**` and `*...*` can cleanly
 * wrap formulas or inline code without inverting emphasis across `$` boundaries.
 */
function protectInlineSpans(input: string): { masked: string; tokens: InlineToken[] } {
  const tokens: InlineToken[] = [];
  let out = '';
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    // Inline code span: `...`
    if (ch === '`') {
      const end = input.indexOf('`', i + 1);
      if (end !== -1) {
        const idx = tokens.length;
        tokens.push({ kind: 'code', content: input.slice(i + 1, end) });
        out += `${TOKEN_START}${idx}${TOKEN_END}`;
        i = end + 1;
        continue;
      }
    }

    // Inline math span: $...$ (non-empty, not escaped \$)
    if (ch === '$' && (i === 0 || input[i - 1] !== '\\')) {
      let end = i + 1;
      while (end < input.length) {
        if (input[end] === '$' && input[end - 1] !== '\\') break;
        end++;
      }
      if (end < input.length && end > i + 1) {
        const idx = tokens.length;
        tokens.push({ kind: 'math', content: input.slice(i + 1, end) });
        out += `${TOKEN_START}${idx}${TOKEN_END}`;
        i = end + 1;
        continue;
      }
    }

    out += ch;
    i++;
  }

  return { masked: out, tokens };
}

function expandTokens(text: string, tokens: InlineToken[], keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;

  while ((match = TOKEN_RE.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const tok = tokens[Number(match[1])];
    if (tok?.kind === 'math') {
      nodes.push(<MathRenderer key={`${keyPrefix}-m-${match.index}`} math={tok.content} />);
    } else if (tok?.kind === 'code') {
      nodes.push(
        <code
          key={`${keyPrefix}-c-${match.index}`}
          className="px-1.5 py-0.5 mx-0.5 rounded-md bg-theme-bg border border-theme-border font-mono text-[0.86em] text-violet-700 dark:text-violet-300"
        >
          {tok.content}
        </code>,
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }
  return nodes;
}

/**
 * Recursively parses `**bold**` and `*italic*` in a string whose math and code
 * spans have already been replaced with opaque tokens. Handles both
 * `**bold with *italic* and $math$**` and `*italic with **bold** and $math$*`.
 */
function parseEmphasis(text: string, tokens: InlineToken[], keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let i = 0;
  let plainStart = 0;
  let nodeCounter = 0;

  const flushPlain = (end: number) => {
    if (end > plainStart) {
      const segment = text.slice(plainStart, end);
      nodes.push(
        <React.Fragment key={`${keyPrefix}-p-${nodeCounter++}`}>
          {expandTokens(segment, tokens, `${keyPrefix}-t-${nodeCounter}`)}
        </React.Fragment>,
      );
    }
  };

  while (i < text.length) {
    // Bold: **...**
    if (text[i] === '*' && text[i + 1] === '*') {
      const close = text.indexOf('**', i + 2);
      if (close !== -1 && close > i + 2) {
        flushPlain(i);
        const inner = text.slice(i + 2, close);
        nodes.push(
          <strong key={`${keyPrefix}-b-${nodeCounter++}`}>
            {parseEmphasis(inner, tokens, `${keyPrefix}-bi-${nodeCounter}`)}
          </strong>,
        );
        i = close + 2;
        plainStart = i;
        continue;
      }
    }

    // Italic: *...* (single asterisk, not followed by whitespace or another asterisk)
    if (text[i] === '*' && text[i + 1] !== '*' && text[i + 1] !== ' ' && text[i + 1] !== undefined) {
      // Find matching single '*' (skipping any nested '**...**' spans)
      let j = i + 1;
      let found = -1;
      while (j < text.length) {
        if (text[j] === '*' && text[j + 1] === '*') {
          const innerClose = text.indexOf('**', j + 2);
          if (innerClose !== -1) {
            j = innerClose + 2;
            continue;
          }
        }
        if (text[j] === '*' && text[j + 1] !== '*' && text[j - 1] !== ' ') {
          found = j;
          break;
        }
        j++;
      }

      if (found !== -1 && found > i + 1) {
        flushPlain(i);
        const inner = text.slice(i + 1, found);
        nodes.push(
          <em key={`${keyPrefix}-e-${nodeCounter++}`}>
            {parseEmphasis(inner, tokens, `${keyPrefix}-ei-${nodeCounter}`)}
          </em>,
        );
        i = found + 1;
        plainStart = i;
        continue;
      }
    }

    i++;
  }

  flushPlain(text.length);
  return nodes;
}

function renderInlineSegment(content: string, keyPrefix: string): React.ReactNode[] {
  const normalized = content
    .replace(/<\/?strong>/gi, '**')
    .replace(/<\/?b>/gi, '**')
    .replace(/<\/?em>/gi, '*')
    .replace(/<\/?i>/gi, '*')
    .replace(/<\/?code>/gi, '`');

  const { masked, tokens } = protectInlineSpans(normalized);
  return parseEmphasis(masked, tokens, keyPrefix);
}

interface LatexTextRendererProps {
  text: string;
}

/**
 * Parses a string containing inline math ($...$), block math ($$...$$),
 * inline code (`...`), and Markdown/HTML bold & italic formatting, rendering
 * math with KaTeX cleanly even when emphasis wraps inline formulas.
 */
export const LatexTextRenderer: React.FC<LatexTextRendererProps> = ({ text }) => {
  // Split by $$ first to isolate display math blocks
  const blocks = text.split('$$');
  return (
    <div className="leading-relaxed">
      {blocks.map((blockContent, blockIdx) => {
        if (blockIdx % 2 === 1) {
          return <MathRenderer key={blockIdx} math={blockContent} block />;
        }

        return (
          <React.Fragment key={blockIdx}>
            {renderInlineSegment(blockContent, `seg-${blockIdx}`)}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export default MathRenderer;
