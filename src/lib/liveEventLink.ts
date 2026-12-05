import type { LiveEvent } from './types';

export type EventLink = {
  kind: 'live' | 'recording';
  url: string;
};

function parseHttpsUrl(rawUrl: string): URL | null {
  try {
    const url = new URL(rawUrl.trim());
    return url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

/** Meeting links stay join links even after the event date has passed. */
export function isMeetingLink(rawUrl: string): boolean {
  const url = parseHttpsUrl(rawUrl);
  if (!url) return false;
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  return host === 'meet.google.com'
    || host === 'zoom.us'
    || host.endsWith('.zoom.us')
    || host === 'zoom.com'
    || host.endsWith('.zoom.com');
}

/**
 * The existing event link field accepts either a future meeting URL or a
 * recording. Future events always open their URL directly; past video links
 * continue through the recording player.
 */
export function resolveEventLink(
  event: Pick<LiveEvent, 'date' | 'recordingUrl'>,
  todayStr: string,
): EventLink | null {
  if (!event.recordingUrl) return null;
  const url = parseHttpsUrl(event.recordingUrl);
  if (!url) return null;
  return {
    kind: event.date >= todayStr || isMeetingLink(url.href) ? 'live' : 'recording',
    url: url.href,
  };
}
