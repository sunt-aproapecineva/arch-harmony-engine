/** Only known video providers may be embedded; other HTTPS links stay external. */
export function resolveLiveRecording(rawUrl: string): { url: string; embedUrl: string | null } | null {
  let url: URL;
  try { url = new URL(rawUrl.trim()); } catch { return null; }
  if (url.protocol !== 'https:') return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  const parts = url.pathname.split('/').filter(Boolean);
  let embedUrl: string | null = null;
  const youtubeHost = ['youtube.com', 'm.youtube.com', 'youtube-nocookie.com'].includes(host);
  if (youtubeHost || host === 'youtu.be') {
    const id = host === 'youtu.be' ? parts[0] :
      parts[0] === 'watch' ? url.searchParams.get('v') :
      ['embed', 'live', 'shorts'].includes(parts[0] ?? '') ? parts[1] : null;
    if (id && /^[\w-]{11}$/.test(id)) {
      const embed = new URL(`https://www.youtube-nocookie.com/embed/${id}`);
      embed.searchParams.set('playsinline', '1');
      embed.searchParams.set('rel', '0');
      const time = url.searchParams.get('start') ?? url.searchParams.get('t');
      if (time && /^\d+(?:h\d+m\d+s|m\d+s|s)?$/.test(time)) {
        const seconds = /^\d+$/.test(time) ? Number(time) :
          Number(time.match(/(\d+)h/)?.[1] ?? 0) * 3600 +
          Number(time.match(/(\d+)m/)?.[1] ?? 0) * 60 +
          Number(time.match(/(\d+)s/)?.[1] ?? 0);
        embed.searchParams.set('start', String(seconds));
      }
      embedUrl = embed.href;
    }
  } else if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const id = parts.find(part => /^\d+$/.test(part));
    if (id) {
      const embed = new URL(`https://player.vimeo.com/video/${id}`);
      const hash = url.searchParams.get('h') ?? parts[parts.indexOf(id) + 1];
      if (hash && /^[a-zA-Z0-9]+$/.test(hash)) embed.searchParams.set('h', hash);
      embedUrl = embed.href;
    }
  } else if (host === 'loom.com' && ['share', 'embed'].includes(parts[0] ?? '')) {
    const id = parts[1];
    if (id && /^[a-fA-F0-9]{32}$/.test(id)) embedUrl = `https://www.loom.com/embed/${id}`;
  }
  return { url: url.href, embedUrl };
}