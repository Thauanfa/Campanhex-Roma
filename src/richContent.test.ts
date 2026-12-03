import test from 'node:test';
import assert from 'node:assert/strict';
import { renderRichContentHtml } from './richContent';
import { SESSION_DAYS } from './sessionsData';

test('renderRichContentHtml renders Markdown headers, nested lists, bold, and italic from session content', () => {
  const html = renderRichContentHtml(
    SESSION_DAYS[0].content || SESSION_DAYS[0].paragraphs,
  );

  assert.match(
    html,
    /<h1>📜 Resumo da Sessão: A Travessia da Espinha de Baal<\/h1>/,
  );
  assert.match(html, /<h2>☀️ Dia 1: O Início da Subida<\/h2>/);
  assert.match(html, /<h3>⛺ A Comitiva \(NPCs Contratados\)<\/h3>/);
  assert.match(
    html,
    /<p>O mestre estabeleceu as mecânicas da comitiva no início da sessão:<\/p>/,
  );
  assert.match(
    html,
    /<li><strong>3 Ajudantes de Acampamento:<\/strong><ul><li><strong>Mago, o Cozinheiro<\/strong>/,
  );
  assert.match(html, /<em>debuff<\/em>/);
  assert.match(html, /<em>Bônus dos Ajudantes:<\/em>/);
  assert.match(html, /<hr>/);
  assert.match(html, /<h2>🌙 Noite 1: O Acampamento, Revelações e Emboscada<\/h2>/);
  assert.match(html, /<h2>☀️ Dia 2: O Bolsão de Vácuo e as Minas de Baal<\/h2>/);
});

test('renderRichContentHtml supports nested lists, ordered lists, blockquotes, hr, strikethrough, code, and links', () => {
  const html = renderRichContentHtml([
    '## Cabeçalho H2',
    '#### Cabeçalho H4',
    '- Item raiz',
    '  - Subitem um',
    '  - Subitem dois',
    '1. Primeiro passo',
    '2. Segundo passo com ~~risco~~ e `dado`',
    '> Citação do mestre',
    '---',
    'Veja [mapa](https://example.com/mapa) e 2 * 3 * 4',
  ]);

  assert.match(html, /<h2>Cabeçalho H2<\/h2>/);
  assert.match(html, /<h4>Cabeçalho H4<\/h4>/);
  assert.match(
    html,
    /<ul><li>Item raiz<ul><li>Subitem um<\/li><li>Subitem dois<\/li><\/ul><\/li><\/ul>/,
  );
  assert.match(
    html,
    /<ol><li>Primeiro passo<\/li><li>Segundo passo com <s>risco<\/s> e <code>dado<\/code><\/li><\/ol>/,
  );
  assert.match(html, /<blockquote><p>Citação do mestre<\/p><\/blockquote>/);
  assert.match(html, /<hr>/);
  assert.match(
    html,
    /<a href="https:\/\/example\.com\/mapa" target="_blank" rel="noopener noreferrer">mapa<\/a> e 2 \* 3 \* 4/,
  );
});

test('renderRichContentHtml stays compatible with safe rich HTML from player notes and strips XSS payloads', () => {
  const html = renderRichContentHtml([
    '<h2 onclick="alert(1)">Título HTML</h2>',
    '<p>Texto com <strong>negrito</strong>, <u>sublinhado</u> e <em>itálico</em>.</p>',
    '<ul><li>Item A</li><li>Item B</li></ul>',
    '<script>alert("xss")</script>',
    '<img src="x" onerror="alert(1)">',
    '[link malicioso](javascript:alert(1))',
  ]);

  assert.match(html, /<h2>Título HTML<\/h2>/);
  assert.match(
    html,
    /<p>Texto com <strong>negrito<\/strong>, <u>sublinhado<\/u> e <em>itálico<\/em>\.<\/p>/,
  );
  assert.match(html, /<ul><li>Item A<\/li><li>Item B<\/li><\/ul>/);
  assert.ok(!html.includes('<script'));
  assert.ok(!html.includes('onclick'));
  assert.ok(!html.includes('onerror'));
  assert.ok(!html.includes('javascript:'));
});

test('renderRichContentHtml preserves separate paragraphs and single line breaks inside strings', () => {
  const html = renderRichContentHtml([
    'Primeiro parágrafo',
    'Segundo parágrafo\nSegunda linha',
  ]);
  assert.equal(
    html,
    '<p>Primeiro parágrafo</p><p>Segundo parágrafo<br>Segunda linha</p>',
  );
});
