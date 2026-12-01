import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextTheme, resolveInitialTheme } from './theme';

test('resolveInitialTheme honors saved theme over default', () => {
  assert.equal(resolveInitialTheme('dark', 'light'), 'dark');
  assert.equal(resolveInitialTheme('light', 'dark'), 'light');
});

test('resolveInitialTheme defaults to dark when unset or invalid', () => {
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme(undefined), 'dark');
  assert.equal(resolveInitialTheme('invalid'), 'dark');
});

test('getNextTheme toggles between light and dark', () => {
  assert.equal(getNextTheme('light'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
});
