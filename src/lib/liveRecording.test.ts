import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveLiveRecording } from './liveRecording';

test('YouTube recording links use the integrated player', () => {
  for (const link of [
    'https://www.youtube.com/watch?v=pekuGxrB-LU',
    'https://youtu.be/pekuGxrB-LU',
    'https://youtube.com/live/pekuGxrB-LU',
  ]) {
    assert.equal(resolveLiveRecording(link)?.embedUrl, 'https://www.youtube-nocookie.com/embed/pekuGxrB-LU?playsinline=1&rel=0');
  }
  assert.match(resolveLiveRecording('https://youtu.be/pekuGxrB-LU?t=1m30s')?.embedUrl ?? '', /start=90/);
});

test('the existing external recording is not embedded', () => {
  const url = 'https://fathom.video/share/P8WcMuF3FGCixNysm_n7Vfcctcu7sdfA';
  assert.deepEqual(resolveLiveRecording(url), { url, embedUrl: null });
});

test('Vimeo and Loom links use their provider embed URLs', () => {
  assert.equal(resolveLiveRecording('https://vimeo.com/123456789/abc123')?.embedUrl, 'https://player.vimeo.com/video/123456789?h=abc123');
  assert.equal(resolveLiveRecording('https://www.loom.com/share/0123456789abcdef0123456789abcdef')?.embedUrl, 'https://www.loom.com/embed/0123456789abcdef0123456789abcdef');
});

test('invalid links cannot become iframe or executable destinations', () => {
  assert.equal(resolveLiveRecording('javascript:alert(1)'), null);
  assert.equal(resolveLiveRecording('not a URL'), null);
  assert.equal(resolveLiveRecording('https://youtube.com.attacker.test/watch?v=pekuGxrB-LU')?.embedUrl, null);
  assert.equal(resolveLiveRecording('https://youtube.com/watch?v=invalid')?.embedUrl, null);
});