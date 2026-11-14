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
 */
function renderInline(line: string, isUser?: boolean): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  // Match [label](url), **bold**, *italic*, or `code`
  const pattern = /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(line.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={`b-${keyIdx++}`} className={isUser ? 'font-bold text-white' : 'font-semibold text-[#0F2922]'}>
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={`c-${keyIdx++}`}
          className={`px-1 py-0.5 rounded text-[12px] font-mono-tech ${
            isUser ? 'bg-white/20 text-white' : 'bg-[#0F2922]/10 text-[#0F2922]'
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
            className={`underline underline-offset-2 font-medium ${
              isUser ? 'text-white hover:text-white/80' : 'text-[#0D7A6F] hover:text-[#095950]'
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

  if (lastIndex < line.length) {
    tokens.push(line.slice(lastIndex));
  }

  return tokens;
}

export const ConciergeRichText: React.FC<ConciergeRichTextProps> = ({ text, isUser }) => {
  if (!text) return null;

  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: { ordered: boolean; content: string }[] = [];
  let listKey = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    const ListTag = isOrdered ? 'ol' : 'ul';
    elements.push(
      <ListTag
        key={`list-${listKey++}`}
        className={`my-1.5 space-y-1 pl-4 ${isOrdered ? 'list-decimal' : 'list-disc'} marker:text-[#D96B27]`}
      >
        {listItems.map((item, idx) => (
          <li key={`li-${idx}`} className="leading-snug">
            {renderInline(item.content, isUser)}
          </li>
        ))}
      </ListTag>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList();
      return;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushList();
      elements.push(<hr key={`hr-${idx}`} className="my-2 border-[#0F2922]/10" />);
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
          className={`font-serif-display font-bold leading-snug mt-2 mb-1 ${
            level <= 2 ? 'text-[15px] text-[#0F2922]' : 'text-[14px] text-[#0D7A6F]'
          }`}
        >
          {renderInline(content, isUser)}
        </div>
      );
      return;
    }

    // Bullet list (- , * , • )
    const bulletMatch = trimmed.match(/^(?:[-*•])\s+(.+)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList();
      listItems.push({ ordered: false, content: bulletMatch[1] });
      return;
    }

    // Numbered list (1. , 2. )
    const numMatch = trimmed.match(/^\d+\.\s+(.+)$/);
    if (numMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList();
      listItems.push({ ordered: true, content: numMatch[1] });
      return;
    }

    // Regular paragraph
    flushList();
    elements.push(
      <p key={`p-${idx}`} className="leading-relaxed my-1 first:mt-0 last:mb-0">
        {renderInline(trimmed, isUser)}
      </p>
    );
  });

  flushList();

  return <div className="space-y-1 text-[14.5px] sm:text-[15px]">{elements}</div>;
};
