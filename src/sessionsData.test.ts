import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SESSION_DAYS,
  formatSessionParagraphs,
  getAdjacentSessionDay,
  getSessionDayById,
  normalizeSessionDays,
} from './sessionsData';

test('SESSION_DAYS contains 10 numbered Dia entries', () => {
  assert.equal(SESSION_DAYS.length, 10);
  SESSION_DAYS.forEach((day, index) => {
    assert.equal(day.dayNumber, index + 1);
    assert.equal(day.title, `Dia ${index + 1}`);
  });
});

test('getSessionDayById finds existing session and returns undefined otherwise', () => {
  const dia3 = getSessionDayById(SESSION_DAYS, 'dia-3');
  assert.ok(dia3);
  assert.equal(dia3.title, 'Dia 3');
  assert.equal(getSessionDayById(SESSION_DAYS, 'dia-99'), undefined);
});

test('formatSessionParagraphs filters blank entries', () => {
  const paragraphs = formatSessionParagraphs(SESSION_DAYS[0]);
  assert.ok(paragraphs.length >= 3);
});

test('normalizeSessionDays fills defaults when user appends minimal parchment entries', () => {
  const normalized = normalizeSessionDays([
    ...SESSION_DAYS,
    {
      title: 'Dia 11',
      paragraphs: ['Primeiro resumo.', '   ', 'Segundo resumo.'],
    },
  ]);

  assert.equal(normalized.length, 11);
  assert.equal(normalized[10].id, 'dia-11');
  assert.equal(normalized[10].dayNumber, 11);
  assert.deepEqual(normalized[10].paragraphs, ['Primeiro resumo.', 'Segundo resumo.']);
});

test('getAdjacentSessionDay navigates cleanly and respects first/last boundaries', () => {
  const fromFirstPrev = getAdjacentSessionDay(SESSION_DAYS, 'dia-1', 'prev');
  assert.equal(fromFirstPrev.day, undefined);
  assert.equal(fromFirstPrev.hasPrev, false);
  assert.equal(fromFirstPrev.hasNext, true);

  const fromFirstNext = getAdjacentSessionDay(SESSION_DAYS, 'dia-1', 'next');
  assert.equal(fromFirstNext.day?.id, 'dia-2');
  assert.equal(fromFirstNext.hasPrev, true);
  assert.equal(fromFirstNext.hasNext, true);

  const fromLastNext = getAdjacentSessionDay(SESSION_DAYS, 'dia-10', 'next');
  assert.equal(fromLastNext.day, undefined);
  assert.equal(fromLastNext.hasPrev, true);
  assert.equal(fromLastNext.hasNext, false);
});
