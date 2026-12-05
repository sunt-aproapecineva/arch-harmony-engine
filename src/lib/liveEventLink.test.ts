import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isMeetingLink, resolveEventLink } from './liveEventLink';

const today = '2026-12-05';

test('a future Google Meet event opens the live participation link', () => {
  const url = 'https://meet.google.com/oqb-cjmm-ytg';
  assert.deepEqual(
    resolveEventLink({ date: '2026-12-10', recordingUrl: url }, today),
    { kind: 'live', url },
  );
});

test('a past video URL remains a recording', () => {
  const url = 'https://www.youtube.com/watch?v=pekuGxrB-LU';
  assert.deepEqual(
    resolveEventLink({ date: '2026-11-12', recordingUrl: url }, today),
    { kind: 'recording', url },
  );
});

test('Meet and Zoom URLs are never reclassified as recordings', () => {
  assert.equal(isMeetingLink('https://meet.google.com/oqb-cjmm-ytg'), true);
  assert.equal(isMeetingLink('https://us06web.zoom.us/j/123456789'), true);
  assert.equal(resolveEventLink({ date: '2026-11-12', recordingUrl: 'https://meet.google.com/oqb-cjmm-ytg' }, today)?.kind, 'live');
});

test('a future event URL opens directly instead of the recording player', () => {
  assert.equal(
    resolveEventLink({ date: '2026-12-24', recordingUrl: 'https://vimeo.com/123456789' }, today)?.kind,
    'live',
  );
});

test('missing or unsafe event links are not rendered as actions', () => {
  assert.equal(resolveEventLink({ date: '2026-12-10' }, today), null);
  assert.equal(resolveEventLink({ date: '2026-12-10', recordingUrl: 'javascript:alert(1)' }, today), null);
  assert.equal(isMeetingLink('https://meet.google.com.attacker.test/event'), false);
});
