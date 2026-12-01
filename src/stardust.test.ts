import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTwinkleAlpha, stepSpark, type Spark } from './stardust';

test('computeTwinkleAlpha stays within [0, 1] and scales with lifeRatio', () => {
  const full = computeTwinkleAlpha(0.8, Math.PI / 2, 1);
  const faded = computeTwinkleAlpha(0.8, Math.PI / 2, 0.25);
  assert.ok(full > 0.7 && full <= 0.8);
  assert.ok(faded < full && faded > 0);
  assert.equal(computeTwinkleAlpha(0.8, 0, 0), 0);
});

test('stepSpark advances position and expires at maxLife', () => {
  const spark: Spark = {
    x: 100,
    y: 100,
    vx: 60,
    vy: -30,
    size: 1.5,
    alpha: 0.7,
    life: 0,
    maxLife: 0.5,
    phase: 0,
    tone: 'crimson',
  };

  const next = stepSpark(spark, 0.1);
  assert.ok(next !== null);
  assert.ok(next.x > 100 && next.y < 100);
  assert.equal(stepSpark(next, 0.45), null);
});
