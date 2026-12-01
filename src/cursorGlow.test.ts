import test from 'node:test';
import assert from 'node:assert/strict';
import { clampToViewport, lerpPoint } from './cursorGlow';

test('lerpPoint interpolates smoothly toward target', () => {
  const next = lerpPoint({ x: 0, y: 0 }, { x: 100, y: 200 }, 0.25);
  assert.deepEqual(next, { x: 25, y: 50 });
});

test('clampToViewport keeps coordinates inside viewport bounds', () => {
  assert.deepEqual(clampToViewport({ x: -20, y: 950 }, 1440, 900), {
    x: 0,
    y: 900,
  });
  assert.deepEqual(clampToViewport({ x: 500, y: 300 }, 1440, 900), {
    x: 500,
    y: 300,
  });
});
