import React from 'react';

interface ConciergeRichTextProps {
  text: string;
  isUser?: boolean;
}

function isSafeUrl(url: string): boolean {
  const trimmed = url.trim().toLowerCase();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:')
  );
}

/**
 * Parses inline markdown (**bold**, *italic*, `code`, [label](url)) safely into React nodes.
 * Handles unclosed in-flight tokens gracefully during live SSE streaming.
 */
function renderInline(line: string, isUser?: boolean): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const cleanLine = line.replace(/\s*---+\s*/g, ' — ').replace(/\s*--\s*/g, ' — ');

  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(cleanLine)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(cleanLine.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong
          key={`b-${keyIdx++}`}
          className={isUser ? 'font-semibold text-white' : 'font-semibold text-[#070A09]'}
        >
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em
          key={`i-${keyIdx++}`}
          className={isUser ? 'italic text-white/90' : 'italic text-[#0B0F0E]/82'}
        >
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={`c-${keyIdx++}`}
          className={`px-1.5 py-0.5 rounded-md text-[12px] ml-mono border ${
            isUser
              ? 'bg-white/15 text-[#E2B974] border-white/20'
              : 'bg-[#F1EFE9] text-[#8E672B] border-[#C89B54]/30 font-medium'
          }`}
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeUrl(linkMatch[2])) {
        const isExternal = linkMatch[2].startsWith('http');
        tokens.push(
          <a
            key={`a-${keyIdx++}`}
            href={linkMatch[2]}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className={`underline underline-offset-3 font-medium transition ${
              isUser
                ? 'text-[#E2B974] hover:text-white'
                : 'text-[#8E672B] hover:text-[#070A09] decoration-[#C89B54]/60'
            }`}
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        tokens.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < cleanLine.length) {
    const remaining = cleanLine.slice(lastIndex);
    const unclosedBold = remaining.match(/^(\s*)\*\*([^*]+)$/);
    if (unclosedBold) {
      if (unclosedBold[1]) tokens.push(unclosedBold[1]);
      tokens.push(
        <strong
          key={`b-stream-${keyIdx++}`}
          className={isUser ? 'font-semibold text-white' : 'font-semibold text-[#070A09]'}
        >
          {unclosedBold[2]}
        </strong>
      );
    } else {
      tokens.push(remaining.replace(/\*\*/g, '').replace(/###/g, ''));
    }
  }

  return tokens;
}

export const ConciergeRichText: React.FC<ConciergeRichTextProps> = ({ text, isUser }) => {
  if (!text) return null;

  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: { ordered: boolean; content: string }[] = [];
  let tableRows: string[][] = [];
  let blockKey = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const ListTag = isOrdered ? 'ol' : 'ul';
    elements.push(
      <ListTag
        key={`list-${blockKey++}`}
        className={`my-2.5 space-y-1.5 pl-5 ${isOrdered ? 'list-decimal' : 'list-disc'} ${
          isUser ? 'marker:text-[#E2B974]' : 'marker:text-[#C89B54]'
        }`}
      >
        {listItems.map((item, idx) => (
          <li
            key={`li-${idx}`}
            className={`leading-[1.68] text-[14.5px] sm:text-[15px] ${
              isUser ? 'text-[#F8F7F4]' : 'text-[#0B0F0E]/90'
            }`}
          >
            {renderInline(item.content, isUser)}
          </li>
        ))}
      </ListTag>
    );
    listItems = [];
  };

  const flushTable = () => {
    if (tableRows.length === 0) return;
    const [headerRow, ...bodyRows] = tableRows;
    elements.push(
      <div
        key={`table-${blockKey++}`}
        className="my-3 overflow-x-auto rounded-xl border border-[#0B0F0E]/12 bg-[#FFFFFF] shadow-2xs"
      >
        <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
          <thead>
            <tr className="bg-[#070A09] text-[#E2B974] ml-mono uppercase tracking-[0.12em] text-[10px]">
              {headerRow.map((cell, cIdx) => (
                <th key={`th-${cIdx}`} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                  {renderInline(cell, true)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#0B0F0E]/8">
            {bodyRows.map((row, rIdx) => (
              <tr
                key={`tr-${rIdx}`}
                className={rIdx % 2 === 1 ? 'bg-[#F8F7F4]/70' : 'bg-[#FFFFFF]'}
              >
                {row.map((cell, cIdx) => (
                  <td key={`td-${rIdx}-${cIdx}`} className="px-3.5 py-2.5 text-[#0B0F0E]/88 leading-snug">
                    {renderInline(cell, false)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    tableRows = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList();
      flushTable();
      return;
    }

    // Markdown table row
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushList();
      if (/^\|(?:\s*:?-+:?\s*\|)+$/.test(trimmed)) {
        return;
      }
      const cells = trimmed
        .slice(1, -1)
        .split('|')
        .map((c) => c.trim());
      tableRows.push(cells);
      return;
    } else {
      flushTable();
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushList();
      elements.push(
        <hr
          key={`hr-${idx}`}
          className={`my-3.5 ${isUser ? 'border-white/18' : 'border-[#C89B54]/28'}`}
        />
      );
      return;
    }

    // Editorial Blockquote
    if (trimmed.startsWith('>')) {
      flushList();
      const quoteText = trimmed.replace(/^>\s*/, '');
      elements.push(
        <blockquote
          key={`quote-${idx}`}
          className={`pl-3.5 my-2.5 border-l-2 py-2 pr-3 rounded-r-xl text-[13px] leading-relaxed italic ${
            isUser
              ? 'border-[#E2B974] bg-white/10 text-white/90'
              : 'border-[#C89B54] bg-[#FFFFFF] text-[#0B0F0E]/82 shadow-2xs'
          }`}
        >
          {renderInline(quoteText, isUser)}
        </blockquote>
      );
      return;
    }

    // Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      elements.push(
        <div
          key={`h-${idx}`}
          className={`ml-serif leading-snug mt-3.5 mb-1.5 ${
            level <= 2
              ? isUser
                ? 'text-xl text-white border-b border-white/18 pb-1'
                : 'text-xl sm:text-[22px] text-[#070A09] border-b border-[#C89B54]/28 pb-1'
              : isUser
              ? 'text-lg text-[#E2B974]'
              : 'text-lg text-[#8E672B]'
          }`}
        >
          {renderInline(content, isUser)}
        </div>
      );
      return;
    }

    // Bullet list
    const bulletMatch = trimmed.match(/^(?:[-*•])\s+(.+)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList();
      listItems.push({ ordered: false, content: bulletMatch[1] });
      return;
    }

    // Numbered list
    const numMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (numMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList();
      listItems.push({ ordered: true, content: numMatch[1] });
      return;
    }

    // Regular paragraph
    flushList();
    elements.push(
      <p
        key={`p-${idx}`}
        className={`leading-[1.7] my-1.5 first:mt-0 last:mb-0 text-[14.5px] sm:text-[15.5px] ${
          isUser ? 'text-[#F8F7F4]' : 'text-[#0B0F0E]/90 font-light'
        }`}
      >
        {renderInline(trimmed, isUser)}
      </p>
    );
  });

  flushList();
  flushTable();

  return <div className="space-y-1.5">{elements}</div>;
};
