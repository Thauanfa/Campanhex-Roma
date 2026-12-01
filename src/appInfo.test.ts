import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAppInfo, parseReadmeTitle } from './appInfo';

test('parseReadmeTitle extracts top-level markdown heading', () => {
  assert.equal(parseReadmeTitle('# Campanhex\n'), 'Campanhex');
  assert.equal(parseReadmeTitle('\n#   My Project  \nDetails'), 'My Project');
});

test('parseReadmeTitle falls back when no heading exists', () => {
  assert.equal(parseReadmeTitle('No heading here'), 'Campanhex');
  assert.equal(parseReadmeTitle('', 'Custom'), 'Custom');
});

test('buildAppInfo returns structured app metadata', () => {
  assert.deepEqual(buildAppInfo('# Campanhex'), {
    name: 'Campanhex',
    description: 'Campanhex web application server.',
  });
});
