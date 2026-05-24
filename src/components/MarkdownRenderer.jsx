/**
 * MarkdownRenderer — lightweight markdown renderer for Lectura.AI
 * No external deps. Handles: headings, bold, italic, bullets, numbered lists, blockquotes, dividers.
 */

function renderInline(text) {
  // Bold + italic: ***text***
  // Bold: **text**
  // Italic: *text*
  const parts = [];
  const regex = /(\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*)/g;
  let last = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      parts.push(<span key={last}>{text.slice(last, match.index)}</span>);
    }
    if (match[2]) {
      parts.push(<strong key={match.index} className="font-bold italic text-white">{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<strong key={match.index} className="font-semibold text-white">{match[3]}</strong>);
    } else if (match[4]) {
      parts.push(<em key={match.index} className="italic text-stone-300">{match[4]}</em>);
    }
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    parts.push(<span key={last}>{text.slice(last)}</span>);
  }
  return parts.length > 0 ? parts : text;
}

export default function MarkdownRenderer({ content, className = '' }) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements = [];
  let i = 0;
  let listBuffer = [];
  let listType = null; // 'ul' | 'ol'

  function flushList() {
    if (listBuffer.length === 0) return;
    if (listType === 'ol') {
      elements.push(
        <ol key={`ol-${i}`} className="list-decimal list-inside space-y-1 my-3 ml-2">
          {listBuffer.map((item, idx) => (
            <li key={idx} className="text-stone-300 text-sm leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ol>
      );
    } else {
      elements.push(
        <ul key={`ul-${i}`} className="space-y-1.5 my-3 ml-2">
          {listBuffer.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 text-stone-300 text-sm leading-relaxed">
              <span className="text-gold-500 mt-1 shrink-0">›</span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ul>
      );
    }
    listBuffer = [];
    listType = null;
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(trimmed)) {
      flushList();
      elements.push(<hr key={i} className="border-stone-800 my-4" />);
      i++; continue;
    }

    // H1
    if (trimmed.startsWith('# ') && !trimmed.startsWith('## ')) {
      flushList();
      const text = trimmed.slice(2);
      elements.push(
        <h1 key={i} className="font-serif text-gold-300 font-bold text-xl mt-6 mb-3 first:mt-0">
          {renderInline(text)}
        </h1>
      );
      i++; continue;
    }

    // H2
    if (trimmed.startsWith('## ') && !trimmed.startsWith('### ')) {
      flushList();
      const text = trimmed.slice(3);
      elements.push(
        <h2 key={i} className="font-serif text-white font-semibold text-base mt-5 mb-2 first:mt-0">
          {renderInline(text)}
        </h2>
      );
      i++; continue;
    }

    // H3
    if (trimmed.startsWith('### ')) {
      flushList();
      const text = trimmed.slice(4);
      elements.push(
        <h3 key={i} className="text-stone-200 font-semibold text-sm mt-4 mb-1.5 first:mt-0">
          {renderInline(text)}
        </h3>
      );
      i++; continue;
    }

    // Blockquote
    if (trimmed.startsWith('> ')) {
      flushList();
      const text = trimmed.slice(2);
      elements.push(
        <blockquote key={i} className="border-l-2 border-gold-500/50 pl-4 py-1 my-3 text-stone-400 text-sm italic">
          {renderInline(text)}
        </blockquote>
      );
      i++; continue;
    }

    // Unordered list
    if (/^[-•*] /.test(trimmed)) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listBuffer.push(trimmed.replace(/^[-•*] /, ''));
      i++; continue;
    }

    // Ordered list
    if (/^\d+\. /.test(trimmed)) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listBuffer.push(trimmed.replace(/^\d+\. /, ''));
      i++; continue;
    }

    // Empty line
    if (trimmed === '') {
      flushList();
      elements.push(<div key={i} className="h-2" />);
      i++; continue;
    }

    // Regular paragraph
    flushList();
    elements.push(
      <p key={i} className="text-stone-300 text-sm leading-relaxed">
        {renderInline(trimmed)}
      </p>
    );
    i++;
  }

  flushList();

  return (
    <div className={`prose-lectura ${className}`}>
      {elements}
    </div>
  );
}
