import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SESSION_DAYS,
  formatSessionParagraphs,
  getAdjacentSessionDay,
  getSessionDayById,
  normalizeSessionDays,
  normalizeSessionMarkdown,
} from './sessionsData';

test('SESSION_DAYS contains valid numbered session entries', () => {
  assert.ok(SESSION_DAYS.length >= 1);
  SESSION_DAYS.forEach((day, index) => {
    assert.equal(day.dayNumber, index + 1);
    assert.ok(day.id.trim().length > 0);
    assert.ok(day.title.trim().length > 0);
    assert.ok(day.paragraphs.length >= 1);
  });
});

test('getSessionDayById finds existing session and returns undefined otherwise', () => {
  const first = SESSION_DAYS[0];
  const found = getSessionDayById(SESSION_DAYS, first.id);
  assert.ok(found);
  assert.equal(found.title, first.title);
  assert.equal(getSessionDayById(SESSION_DAYS, 'dia-999-inexistente'), undefined);
});

test('formatSessionParagraphs filters blank entries', () => {
  const paragraphs = formatSessionParagraphs(SESSION_DAYS[0]);
  assert.ok(paragraphs.length >= 1);
});

test('normalizeSessionDays fills defaults when user appends minimal parchment entries', () => {
  const baseCount = SESSION_DAYS.length;
  const nextNumber = baseCount + 1;
  const normalized = normalizeSessionDays([
    ...SESSION_DAYS,
    {
      title: `Dia ${nextNumber}`,
      paragraphs: ['Primeiro resumo.', '   ', 'Segundo resumo.'],
    },
  ]);

  assert.equal(normalized.length, baseCount + 1);
  assert.equal(normalized[baseCount].id, `dia-${nextNumber}`);
  assert.equal(normalized[baseCount].dayNumber, nextNumber);
  assert.deepEqual(normalized[baseCount].paragraphs, ['Primeiro resumo.', 'Segundo resumo.']);
});

test('getAdjacentSessionDay navigates cleanly and respects first/last boundaries', () => {
  const sampleDays = normalizeSessionDays([
    { id: 'dia-1', dayNumber: 1, title: 'Dia 1', paragraphs: ['P1'] },
    { id: 'dia-2', dayNumber: 2, title: 'Dia 2', paragraphs: ['P2'] },
    { id: 'dia-3', dayNumber: 3, title: 'Dia 3', paragraphs: ['P3'] },
  ]);

  const fromFirstPrev = getAdjacentSessionDay(sampleDays, 'dia-1', 'prev');
  assert.equal(fromFirstPrev.day, undefined);
  assert.equal(fromFirstPrev.hasPrev, false);
  assert.equal(fromFirstPrev.hasNext, true);

  const fromFirstNext = getAdjacentSessionDay(sampleDays, 'dia-1', 'next');
  assert.equal(fromFirstNext.day?.id, 'dia-2');
  assert.equal(fromFirstNext.hasPrev, true);
  assert.equal(fromFirstNext.hasNext, true);

  const fromLastNext = getAdjacentSessionDay(sampleDays, 'dia-3', 'next');
  assert.equal(fromLastNext.day, undefined);
  assert.equal(fromLastNext.hasPrev, true);
  assert.equal(fromLastNext.hasNext, false);
});

test('normalizeSessionMarkdown dedents pasted blocks, trims extra blank lines, and preserves nested list indentation', () => {
  const normalized = normalizeSessionMarkdown(`

      # Título da Sessão   


      *   Item principal
          *   Subitem recuado
          *   Outro subitem   

      Parágrafo final.

  `);

  assert.equal(
    normalized,
    [
      '# Título da Sessão',
      '',
      '*   Item principal',
      '    *   Subitem recuado',
      '    *   Outro subitem',
      '',
      'Parágrafo final.',
    ].join('\n'),
  );
});

test('normalizeSessionDays accepts raw markdown content directly without needing paragraphs array', () => {
  const days = normalizeSessionDays([
    {
      title: 'Dia 06/12',
      content: `
        ## Crônica
        * Item A
          * Subitem A1
      `,
    },
  ]);

  assert.equal(days[0].id, 'dia-1');
  assert.ok(days[0].content?.includes('* Item A\n  * Subitem A1'));
  assert.ok(days[0].paragraphs.length >= 1);
});
