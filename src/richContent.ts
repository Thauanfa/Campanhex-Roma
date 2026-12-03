const STRIP_CONTENT_TAGS = new Set([
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'svg',
  'math',
  'noscript',
  'template',
]);

const SAFE_HTML_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'br',
  'hr',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'div',
]);

const SAFE_INLINE_HTML_TAGS = new Set([
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'code',
  'br',
]);

const BLOCK_HTML_START_RE =
  /^<\/?(?:h[1-6]|p|ul|ol|li|blockquote|hr|div)(?:\s[^>]*)?\/?>/i;
const HEADING_RE = /^(#{1,6})\s+(.+?)\s*#*$/;
const HR_RE = /^(?:-\s*){3,}$|^(?:\*\s*){3,}$|^(?:_\s*){3,}$/;
const BLOCKQUOTE_RE = /^>\s?(.*)$/;
const LIST_ITEM_RE = /^([ \t]*)(?:([-*+])|(\d+[.)]))\s+(.*)$/;

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function stripDangerousTags(raw: string): string {
  const normalizedInput = raw
    .replace(/\r\n/g, '\n')
    .replace(/<!--[\s\S]*?-->/g, '');

  let result = '';
  let index = 0;
  let hiddenTagDepth = 0;
  let activeHiddenTag = '';

  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^>]*)?\/?>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(normalizedInput)) !== null) {
    const matchStart = match.index;
    if (hiddenTagDepth === 0 && matchStart > index) {
      result += normalizedInput.slice(index, matchStart);
    }

    const fullMatch = match[0];
    const isClosing = fullMatch.startsWith('</');
    const rawName = match[1].toLowerCase();

    if (STRIP_CONTENT_TAGS.has(rawName)) {
      if (!isClosing && !fullMatch.endsWith('/>')) {
        if (hiddenTagDepth === 0) {
          activeHiddenTag = rawName;
        }
        if (rawName === activeHiddenTag) {
          hiddenTagDepth += 1;
        }
      } else if (
        isClosing &&
        rawName === activeHiddenTag &&
        hiddenTagDepth > 0
      ) {
        hiddenTagDepth -= 1;
        if (hiddenTagDepth === 0) {
          activeHiddenTag = '';
        }
      }
      index = tagRegex.lastIndex;
      continue;
    }

    if (hiddenTagDepth === 0) {
      result += fullMatch;
    }

    index = tagRegex.lastIndex;
  }

  if (hiddenTagDepth === 0 && index < normalizedInput.length) {
    result += normalizedInput.slice(index);
  }

  return result;
}

function normalizeSafeHtmlTagName(rawTag: string): string {
  const lower = rawTag.toLowerCase();
  if (lower === 'div') return 'p';
  if (lower === 'h5' || lower === 'h6') return 'h4';
  return lower;
}

function sanitizeSafeHtmlFragment(raw: string): string {
  const cleaned = stripDangerousTags(raw);
  let result = '';
  let index = 0;
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^>]*)?\/?>/g;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(cleaned)) !== null) {
    const matchStart = match.index;
    if (matchStart > index) {
      result += formatInlineRichContent(cleaned.slice(index, matchStart));
    }

    const fullMatch = match[0];
    const isClosing = fullMatch.startsWith('</');
    const rawName = match[1].toLowerCase();

    if (SAFE_HTML_TAGS.has(rawName)) {
      const mapped = normalizeSafeHtmlTagName(rawName);
      if (mapped === 'br' || mapped === 'hr') {
        if (!isClosing) {
          result += `<${mapped}>`;
        }
      } else if (isClosing) {
        result += `</${mapped}>`;
      } else {
        result += `<${mapped}>`;
      }
    }

    index = tagRegex.lastIndex;
  }

  if (index < cleaned.length) {
    result += formatInlineRichContent(cleaned.slice(index));
  }

  return result.trim();
}

export function formatInlineRichContent(rawText: string): string {
  const placeholders: string[] = [];
  const stash = (html: string): string => {
    const token = `\uE000${placeholders.length}\uE001`;
    placeholders.push(html);
    return token;
  };

  // 1. Preserve backslash-escaped punctuation
  let working = rawText.replace(
    /\\([\\`*_{}[\]()#+\-.!~<>])/g,
    (_m, ch: string) => stash(escapeHtml(ch)),
  );

  // 2. Preserve inline code spans
  working = working.replace(/`([^`\n]+?)`/g, (_m, code: string) =>
    stash(`<code>${escapeHtml(code)}</code>`),
  );

  // 3. Preserve safe inline HTML tags (stripping attributes) and drop disallowed HTML tags
  working = working.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^>]*)?\/?>/g,
    (_fullMatch, slash: string, tagName: string) => {
      const lower = tagName.toLowerCase();
      if (!SAFE_INLINE_HTML_TAGS.has(lower)) {
        return '';
      }
      const isClosing = slash === '/';
      if (lower === 'br') {
        return isClosing ? '' : stash('<br>');
      }
      return stash(isClosing ? `</${lower}>` : `<${lower}>`);
    },
  );

  // 4. Preserve safe HTTP/HTTPS markdown links and neutralize unsafe link schemes
  working = working.replace(
    /\[([^\]\n]+)\]\(((?:[^()\s\n]|\([^()\s\n]*\))+)\)/gi,
    (_m, label: string, url: string) => {
      const trimmedUrl = url.trim();
      const formattedLabel = formatInlineEmphasis(escapeHtml(label));
      if (!/^https?:\/\//i.test(trimmedUrl)) {
        return stash(formattedLabel);
      }
      const safeHref = escapeHtml(trimmedUrl);
      return stash(
        `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">${formattedLabel}</a>`,
      );
    },
  );

  // 5. Escape all remaining text and apply inline markdown emphasis
  working = formatInlineEmphasis(escapeHtml(working));

  // 6. Restore stashed tokens
  return working.replace(/\uE000(\d+)\uE001/g, (_m, idx: string) => {
    return placeholders[Number(idx)] ?? '';
  });
}

function formatInlineEmphasis(escapedText: string): string {
  let out = escapedText;
  // Bold + Italic
  out = out.replace(
    /\*\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*\*/g,
    '<strong><em>$1</em></strong>',
  );
  out = out.replace(
    /___(?!\s)([^_\n]+?)(?<!\s)___/g,
    '<strong><em>$1</em></strong>',
  );
  // Bold
  out = out.replace(
    /\*\*(?!\s)([^*\n]+?)(?<!\s)\*\*/g,
    '<strong>$1</strong>',
  );
  out = out.replace(
    /__(?!\s)([^_\n]+?)(?<!\s)__/g,
    '<strong>$1</strong>',
  );
  // Italic
  out = out.replace(/\*(?!\s)([^*\n]+?)(?<!\s)\*/g, '<em>$1</em>');
  out = out.replace(
    /(^|[^\w])_(?!\s)([^_\n]+?)(?<!\s)_(?=[^\w]|$)/g,
    '$1<em>$2</em>',
  );
  // Strikethrough
  out = out.replace(/~~(?!\s)([^~\n]+?)(?<!\s)~~/g, '<s>$1</s>');
  return out;
}

interface ListFrame {
  type: 'ul' | 'ol';
  indent: number;
  hasOpenLi: boolean;
}

function isListLine(line: string): boolean {
  return LIST_ITEM_RE.test(line);
}

function isBlockquoteLine(line: string): boolean {
  return BLOCKQUOTE_RE.test(line.trim());
}

export function renderRichContentHtml(input: unknown): string {
  const rawChunks: string[] = Array.isArray(input)
    ? input.filter((item): item is string => typeof item === 'string')
    : typeof input === 'string'
      ? [input]
      : [];

  if (rawChunks.length === 0) return '';

  // Build unified line stream where separate array items preserve paragraph boundaries
  // except when adjacent items continue a list or blockquote.
  const lines: string[] = [];
  for (let i = 0; i < rawChunks.length; i++) {
    const cleaned = stripDangerousTags(rawChunks[i]);
    if (!cleaned.trim()) continue;

    const chunkLines = cleaned.split('\n');
    if (lines.length > 0) {
      const prevLine = lines[lines.length - 1];
      const firstLine = chunkLines[0];
      const continuesList = isListLine(prevLine) && isListLine(firstLine);
      const continuesQuote =
        isBlockquoteLine(prevLine) && isBlockquoteLine(firstLine);

      if (!continuesList && !continuesQuote && prevLine !== '') {
        lines.push('');
      }
    }

    lines.push(...chunkLines);
  }

  const htmlParts: string[] = [];
  let paragraphLines: string[] = [];
  let quoteLines: string[] = [];
  const listStack: ListFrame[] = [];

  const flushParagraph = (): void => {
    if (paragraphLines.length === 0) return;
    const content = paragraphLines
      .map((line) => formatInlineRichContent(line))
      .join('<br>');
    if (content.trim()) {
      htmlParts.push(`<p>${content}</p>`);
    }
    paragraphLines = [];
  };

  const flushQuote = (): void => {
    if (quoteLines.length === 0) return;
    const innerHtml = renderRichContentHtml(quoteLines.join('\n'));
    if (innerHtml) {
      htmlParts.push(`<blockquote>${innerHtml}</blockquote>`);
    }
    quoteLines = [];
  };

  const flushLists = (): void => {
    while (listStack.length > 0) {
      const frame = listStack.pop()!;
      if (frame.hasOpenLi) {
        htmlParts.push('</li>');
      }
      htmlParts.push(`</${frame.type}>`);
    }
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushParagraph();
      flushQuote();
      flushLists();
      continue;
    }

    // Check explicit block-level HTML line/fragment
    if (BLOCK_HTML_START_RE.test(trimmed)) {
      flushParagraph();
      flushQuote();
      flushLists();
      const sanitizedHtml = sanitizeSafeHtmlFragment(trimmed);
      if (sanitizedHtml) {
        htmlParts.push(sanitizedHtml);
      }
      continue;
    }

    // Horizontal rule
    if (HR_RE.test(trimmed)) {
      flushParagraph();
      flushQuote();
      flushLists();
      htmlParts.push('<hr>');
      continue;
    }

    // Headings (# .. ######, clamping 5-6 to h4)
    const headingMatch = HEADING_RE.exec(trimmed);
    if (headingMatch) {
      flushParagraph();
      flushQuote();
      flushLists();
      const level = Math.min(headingMatch[1].length, 4);
      htmlParts.push(
        `<h${level}>${formatInlineRichContent(headingMatch[2])}</h${level}>`,
      );
      continue;
    }

    // Blockquotes (> ...)
    const quoteMatch = BLOCKQUOTE_RE.exec(trimmed);
    if (quoteMatch) {
      flushParagraph();
      flushLists();
      quoteLines.push(quoteMatch[1]);
      continue;
    }

    // Lists (-, *, +, or 1. / 1))
    const listMatch = LIST_ITEM_RE.exec(rawLine);
    if (listMatch) {
      flushParagraph();
      flushQuote();

      const indent = listMatch[1].replace(/\t/g, '  ').length;
      const listType: 'ul' | 'ol' = listMatch[2] ? 'ul' : 'ol';
      const itemContent = formatInlineRichContent(listMatch[4]);

      if (listStack.length === 0) {
        htmlParts.push(`<${listType}>`);
        listStack.push({ type: listType, indent, hasOpenLi: false });
      } else {
        let top = listStack[listStack.length - 1];
        if (indent > top.indent) {
          if (!top.hasOpenLi) {
            htmlParts.push('<li>');
            top.hasOpenLi = true;
          }
          htmlParts.push(`<${listType}>`);
          listStack.push({ type: listType, indent, hasOpenLi: false });
        } else {
          while (
            listStack.length > 1 &&
            indent < listStack[listStack.length - 1].indent
          ) {
            const closing = listStack.pop()!;
            if (closing.hasOpenLi) {
              htmlParts.push('</li>');
            }
            htmlParts.push(`</${closing.type}>`);
          }
          top = listStack[listStack.length - 1];
          if (top.type !== listType && indent <= top.indent) {
            if (top.hasOpenLi) {
              htmlParts.push('</li>');
            }
            htmlParts.push(`</${top.type}>`);
            listStack.pop();
            htmlParts.push(`<${listType}>`);
            listStack.push({ type: listType, indent, hasOpenLi: false });
          }
        }
      }

      const active = listStack[listStack.length - 1];
      if (active.hasOpenLi) {
        htmlParts.push('</li>');
      }
      htmlParts.push(`<li>${itemContent}`);
      active.hasOpenLi = true;
      continue;
    }

    // Regular paragraph line
    flushQuote();
    flushLists();
    paragraphLines.push(trimmed);
  }

  flushParagraph();
  flushQuote();
  flushLists();

  return htmlParts.join('');
}
