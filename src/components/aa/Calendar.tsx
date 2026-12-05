import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ExternalLink, Download, PlayCircle } from 'lucide-react';
import { LiveEvent } from '../../lib/types';
import { Button } from '@/components/ui/button';
import { LiveRecordingDialog } from './LiveRecordingDialog';
import { resolveEventLink, type EventLink } from '@/lib/liveEventLink';

interface ModuleUnlock {
  date: string;
  title: string;
  moduleId: string;
}

interface CalendarProps {
  events: LiveEvent[];
  moduleUnlocks: ModuleUnlock[];
}

const DAYS = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ', 'Du'];
const MONTHS = [
  'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
  'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie',
];

/**
 * Începutul și sfârșitul unui eveniment, ca text local `YYYYMMDDTHHMMSS`.
 * Ora lipsă înseamnă 19:00; durata implicită e o oră, iar trecerea peste
 * miezul nopții e lăsată pe seama Date, ca 23:30 să nu devină „24:30”.
 */
function eventRange(event: LiveEvent): { start: string; end: string } {
  const [hRaw, mRaw] = (event.time || '19:00').split(':');
  const h = Number(hRaw) || 0;
  const m = Number(mRaw) || 0;
  const [y, mo, d] = event.date.split('-').map(Number);
  const startDate = new Date(y, (mo || 1) - 1, d || 1, h, m);
  const minutes = Number((event.duration || '').match(/\d+/)?.[0]) || 60;
  const endDate = new Date(startDate.getTime() + minutes * 60000);
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}${String(dt.getDate()).padStart(2, '0')}` +
    `T${String(dt.getHours()).padStart(2, '0')}${String(dt.getMinutes()).padStart(2, '0')}00`;
  return { start: fmt(startDate), end: fmt(endDate) };
}

function toGCalUrl(event: LiveEvent): string {
  const { start, end } = eventRange(event);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: event.description || '',
    ctz: 'Europe/Chisinau',
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

function escapeIcs(text: string): string {
  return (text || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

function downloadAllIcs(events: LiveEvent[]) {
  if (events.length === 0) return;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'CALSCALE:GREGORIAN',
    'PRODID:-//Arhitectura Afacerii//RO',
  ];
  events.forEach(ev => {
    const { start, end } = eventRange(ev);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@arhitectura-afacerii`,
      `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Europe/Chisinau:${start}`,
      `DTEND;TZID=Europe/Chisinau:${end}`,
      `SUMMARY:${escapeIcs(ev.title)}`,
      `DESCRIPTION:${escapeIcs(ev.description)}`,
      'END:VEVENT'
    );
  });
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'arhitectura-afacerii.ics';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  // 0=Sun..6=Sat → convert to Mon-first (0=Mon..6=Sun)
  const d = new Date(year, month, 1).getDay();
  return (d + 6) % 7;
}

function EventLinkRow({ event, link, onOpenRecording }: {
  event: LiveEvent;
  link: EventLink;
  onOpenRecording: (event: LiveEvent) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const d = new Date(event.date + 'T12:00:00');
  const isLive = link.kind === 'live';
  const content = (
    <>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)' }}>{d.toLocaleDateString('ro-RO', { month: 'short' })}</div>
        <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--fg)', lineHeight: 1.1 }}>{d.getDate()}</div>
      </div>
      <div style={{ alignSelf: 'stretch', borderRadius: 2, background: isLive ? 'var(--ok)' : 'var(--gold)' }} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)' }}>{event.title}</div>
        <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>{[event.time, event.duration].filter(Boolean).join(' · ')}</div>
      </div>
      <span className="col-start-3 inline-flex items-center gap-1 text-xs font-semibold text-gold sm:col-start-auto">
        {isLive ? <ExternalLink size={13} /> : <PlayCircle size={13} />}
        {isLive ? 'Deschide linkul pentru Live' : 'Deschide înregistrarea'}
      </span>
    </>
  );
  const rowProps = {
    className: 'grid h-auto w-full grid-cols-[40px_3px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 whitespace-normal rounded-md border-b border-border px-2 py-2 text-left sm:grid-cols-[40px_3px_minmax(0,1fr)_auto]',
    style: {
      background: hovered ? 'var(--bg-3)' : 'transparent',
      color: 'var(--fg)',
      font: 'inherit',
      textDecoration: 'none',
      transition: 'background 0.15s',
    },
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onFocus: () => setHovered(true),
    onBlur: () => setHovered(false),
  };

  return isLive ? (
    <a {...rowProps} href={link.url} target="_blank" rel="noopener noreferrer">{content}</a>
  ) : (
    <button {...rowProps} type="button" onClick={() => onOpenRecording(event)}>{content}</button>
  );
}

export const Calendar: React.FC<CalendarProps> = ({ events, moduleUnlocks }) => {
  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  // Luna de start: cea a primului eveniment viitor, ca elevul să nu deschidă
  // o lună goală când întâlnirile sunt peste câteva săptămâni.
  const firstUpcoming = [...events].map(e => e.date).sort().find(d => d >= todayKey);
  const initial = firstUpcoming ? firstUpcoming.split('-').map(Number) : null;
  const [viewYear, setViewYear] = useState(initial ? initial[0] : today.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial ? initial[1] - 1 : today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedRecording, setSelectedRecording] = useState<LiveEvent | null>(null);
  // Evenimentele vin asincron din context: la primul render `events` e gol,
  // deci starea s-ar bloca pe luna curentă. Cât timp elevul n-a navigat manual,
  // când ajung evenimentele mutăm vederea pe luna primei întâlniri viitoare.
  const userNavigated = useRef(false);
  useEffect(() => {
    if (userNavigated.current || !firstUpcoming) return;
    const [y, m] = firstUpcoming.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
  }, [firstUpcoming]);

  const prevMonth = () => {
    userNavigated.current = true;
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    userNavigated.current = true;
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  // Build date → event map
  const eventMap: Record<string, LiveEvent[]> = {};
  events.forEach(ev => {
    if (!eventMap[ev.date]) eventMap[ev.date] = [];
    eventMap[ev.date].push(ev);
  });

  const unlockMap: Record<string, ModuleUnlock[]> = {};
  moduleUnlocks.forEach(u => {
    if (!unlockMap[u.date]) unlockMap[u.date] = [];
    unlockMap[u.date].push(u);
  });

  const toDateStr = (year: number, month: number, day: number) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const todayStr = toDateStr(today.getFullYear(), today.getMonth(), today.getDate());

  // Selected date events
  const selectedEvents = selectedDate ? (eventMap[selectedDate] || []) : [];
  const selectedUnlocks = selectedDate ? (unlockMap[selectedDate] || []) : [];

  // Build grid cells
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
        <button
          onClick={prevMonth}
          style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', color: 'var(--fg-2)', padding: '5px 8px', display: 'flex', alignItems: 'center', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hi)'; e.currentTarget.style.color = 'var(--fg)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--fg-2)'; }}
        >
          <ChevronLeft size={15} />
        </button>
        <div className="font-aboreto" style={{ fontSize: 13, letterSpacing: '0.08em', color: 'var(--fg)' }}>
          {MONTHS[viewMonth]} {viewYear}
        </div>
        <button
          onClick={nextMonth}
          style={{ background: 'none', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer', color: 'var(--fg-2)', padding: '5px 8px', display: 'flex', alignItems: 'center', transition: 'all 0.15s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hi)'; e.currentTarget.style.color = 'var(--fg)'; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--fg-2)'; }}
        >
          <ChevronRight size={15} />
        </button>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', padding: '8px 16px 4px', gap: 2 }}>
        {DAYS.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--fg-3)', textTransform: 'uppercase', padding: '4px 0' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid — horizontally scrollable on small screens */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{ minWidth: 280, display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', padding: '0 16px 16px', gap: 2 }}>
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} style={{ aspectRatio: '1', minHeight: 44 }} />;
            }
            const dateStr = toDateStr(viewYear, viewMonth, day);
            const isToday = dateStr === todayStr;
            const isPast = dateStr < todayStr;
            const hasEvents = !!eventMap[dateStr];
            const hasUnlocks = !!unlockMap[dateStr];
            const isSelected = dateStr === selectedDate;
            const evList = eventMap[dateStr] || [];
            const hasZoom = evList.some(e => e.type === 'zoom');
            const hasWorkshop = evList.some(e => e.type === 'workshop');

            const chips: { label: string; color: string; bg: string }[] = [
              ...evList.map(e => ({
                label: `${e.time || ''} ${e.title}`.trim(),
                color: e.type === 'zoom' ? 'var(--ok)' : 'var(--gold)',
                bg: e.type === 'zoom' ? 'color-mix(in srgb, var(--ok) 14%, transparent)' : 'var(--gold-dim)',
              })),
              ...(unlockMap[dateStr] || []).map(() => ({ label: 'Modul nou', color: 'var(--accent)', bg: 'var(--accent-dim)' })),
            ];

            return (
              <button
                key={dateStr}
                title={[...evList.map(e => e.title), ...(unlockMap[dateStr] || []).map(u => `Se deschide: ${u.title}`)].join('\n') || undefined}
                onClick={() => {
                  if (hasEvents || hasUnlocks) {
                    setSelectedDate(isSelected ? null : dateStr);
                  }
                }}
                style={{
                  minHeight: 64,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'flex-start',
                  gap: 3,
                  borderRadius: 9,
                  border: isSelected ? '1px solid var(--gold)' : '1px solid transparent',
                  borderTop: isSelected ? '1px solid var(--gold)' : '1px solid var(--border)',
                  background: isSelected ? 'var(--gold-dim)' : 'transparent',
                  cursor: (hasEvents || hasUnlocks) ? 'pointer' : 'default',
                  opacity: isPast && !isToday ? 0.45 : 1,
                  transition: 'all 0.15s',
                  padding: '5px 3px',
                  minWidth: 0,
                }}
                onMouseEnter={e => {
                  if ((hasEvents || hasUnlocks) && !isSelected) {
                    e.currentTarget.style.background = 'var(--bg-3)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isSelected) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span style={{
                  alignSelf: 'center', width: 22, height: 22, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: isToday ? 700 : 500, lineHeight: 1,
                  background: isToday ? 'var(--accent)' : 'transparent',
                  color: isToday ? 'var(--bg)' : 'var(--fg)',
                }}>
                  {day}
                </span>
                {chips.slice(0, 2).map((c, i) => (
                  <span key={i} style={{
                    display: 'block', fontSize: 9, lineHeight: 1.3, fontWeight: 600, color: c.color, background: c.bg,
                    borderLeft: `2px solid ${c.color}`, borderRadius: 3, padding: '1px 3px', textAlign: 'left',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {c.label}
                  </span>
                ))}
                {chips.length > 2 && <span style={{ fontSize: 9, color: 'var(--fg-3)' }}>+{chips.length - 2}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, padding: '0 20px 14px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--fg-3)' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ok)' }} /> Live de grup
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--fg-3)' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--gold)' }} /> Workshop practic
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--fg-3)' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} /> Se deschide un modul nou
        </div>
      </div>

      {/* Linkurile viitoare deschid întâlnirea; doar video-urile trecute ajung în player. */}
      {(() => {
        const linkedEvents = events.flatMap(event => {
          const link = resolveEventLink(event, todayStr);
          return link ? [{ event, link }] : [];
        });
        const liveLinks = linkedEvents
          .filter(({ event, link }) => link.kind === 'live' && event.date >= todayStr)
          .sort((a, b) => a.event.date.localeCompare(b.event.date));
        const recs = linkedEvents
          .filter(({ link }) => link.kind === 'recording')
          .sort((a, b) => b.event.date.localeCompare(a.event.date));
        if (liveLinks.length === 0 && recs.length === 0) return null;
        return (
          <div style={{ margin: '0 16px 16px', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            {liveLinks.length > 0 && (
              <div style={{ marginBottom: recs.length > 0 ? 16 : 0 }}>
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg-3)', marginBottom: 8 }}>Linkuri pentru Live</div>
                {liveLinks.map(({ event, link }) => (
                  <EventLinkRow key={`live-${event.id}`} event={event} link={link} onOpenRecording={setSelectedRecording} />
                ))}
              </div>
            )}
            {recs.length > 0 && (
              <div>
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg-3)', marginBottom: 8 }}>Înregistrări live</div>
                {recs.map(({ event, link }) => (
                  <EventLinkRow key={`rec-${event.id}`} event={event} link={link} onOpenRecording={setSelectedRecording} />
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {/* Următoarele evenimente — listă în stil Apple, ca elevul să vadă ce e fiecare punct */}
      {(() => {
        const upcoming = [
          ...events.filter(e => e.date >= todayStr).map(e => ({
            key: e.id,
            date: e.date,
            title: e.title,
            sub: [`${e.time || ''}${e.duration ? ' · ' + e.duration : ''}`, e.description].filter(Boolean).join(' · '),
            color: e.type === 'zoom' ? 'var(--ok)' : 'var(--gold)',
          })),
          ...moduleUnlocks.filter(u => u.date >= todayStr).map(u => ({ key: 'u-' + u.moduleId, date: u.date, title: u.title, sub: 'Se deschide un modul nou cu lecții și exerciții', color: 'var(--accent)' })),
        ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
        if (upcoming.length === 0) return null;
        return (
          <div style={{ margin: '0 16px 16px', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--fg-3)', marginBottom: 8 }}>Urmează</div>
            {upcoming.map(u => {
              const d = new Date(u.date + 'T12:00:00');
              return (
                <button key={u.key} onClick={() => { userNavigated.current = true; setViewYear(d.getFullYear()); setViewMonth(d.getMonth()); setSelectedDate(u.date); }}
                  style={{ display: 'flex', width: '100%', gap: 12, alignItems: 'center', padding: '8px 4px', background: 'none', border: 'none', borderBottom: '1px solid var(--border)', cursor: 'pointer', textAlign: 'left' }}>
                  <div style={{ width: 40, flexShrink: 0, textAlign: 'center' }}>
                    <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: 'var(--accent)' }}>{d.toLocaleDateString('ro-RO', { month: 'short' })}</div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--fg)', lineHeight: 1.1 }}>{d.getDate()}</div>
                  </div>
                  <div style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, background: u.color, flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)' }}>{u.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--fg-3)', marginTop: 2 }}>{u.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>
        );
      })()}

      {/* Event detail popup */}
      {selectedDate && (selectedEvents.length > 0 || selectedUnlocks.length > 0) && (
        <div style={{ margin: '0 16px 16px', background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, position: 'relative' }}>
          <button
            onClick={() => setSelectedDate(null)}
            style={{ position: 'absolute', top: 10, right: 10, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--fg-3)', padding: 2, display: 'flex', alignItems: 'center' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-3)')}
          >
            <X size={14} />
          </button>

          <div style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 12, fontWeight: 500 }}>
            {new Date(selectedDate + 'T12:00:00').toLocaleDateString('ro-RO', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>

          {selectedEvents.map(ev => (
            <div key={ev.id} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                  background: ev.type === 'zoom' ? 'var(--ok)' : 'var(--gold)',
                }} />
                <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)' }}>{ev.title}</div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--fg-3)', marginBottom: 8, paddingLeft: 16 }}>
                {ev.time} · {ev.duration}
              </div>
              <div style={{ fontSize: 12, color: 'var(--fg-2)', lineHeight: 1.5, marginBottom: 10, paddingLeft: 16 }}>
                {ev.description}
              </div>
              {ev.workshopThemes && ev.workshopThemes.length > 0 && (
                <div style={{ paddingLeft: 16, marginBottom: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 4 }}>Teme posibile:</div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {ev.workshopThemes.map(theme => (
                      <span key={theme} style={{ fontSize: 11, padding: '2px 8px', background: 'var(--gold-dim)', border: '1px solid rgba(201,169,110,0.2)', borderRadius: 99, color: 'var(--gold)' }}>
                        {theme}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, paddingLeft: 16, flexWrap: 'wrap' }}>
                {ev.recordingUrl && (() => {
                  const link = resolveEventLink(ev, todayStr);
                  if (!link) return null;
                  return link.kind === 'live' ? (
                    <Button asChild variant="secondary" size="sm" className="border border-border-hi text-gold">
                      <a href={link.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink size={12} /> Deschide linkul pentru Live
                      </a>
                    </Button>
                  ) : (
                    <Button variant="secondary" size="sm" onClick={() => setSelectedRecording(ev)} className="border border-border-hi text-gold">
                      <PlayCircle size={12} /> Deschide înregistrarea
                    </Button>
                  );
                })()}
                <a
                  href={toGCalUrl(ev)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    padding: '5px 12px', background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)',
                    borderRadius: 7, fontSize: 11, color: 'var(--accent)', textDecoration: 'none',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget as HTMLAnchorElement).style.background = 'rgba(196,240,228,0.18)'}
                  onMouseLeave={e => (e.currentTarget as HTMLAnchorElement).style.background = 'var(--accent-dim)'}
                >
                  <ExternalLink size={11} /> Adaugă în Google Calendar
                </a>
              </div>
            </div>
          ))}

          {selectedUnlocks.map(u => (
            <div key={u.moduleId} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: selectedEvents.length > 0 ? 10 : 0, padding: '8px 12px', background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.15)', borderRadius: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
              <div style={{ fontSize: 12, color: 'var(--accent)' }}>
                Se deblochează: <strong>{u.title}</strong>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Download ICS button — doar când există întâlniri de exportat */}
      {events.length > 0 ? (
        <div style={{ padding: '0 16px 16px' }}>
          <button
            onClick={() => downloadAllIcs(events)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '7px 14px', background: 'transparent', border: '1px solid var(--border)',
              borderRadius: 8, cursor: 'pointer', fontSize: 12, color: 'var(--fg-2)',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--border-hi)'; e.currentTarget.style.color = 'var(--fg)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--fg-2)'; }}
          >
            <Download size={13} /> Descarcă .ics (Apple Calendar)
          </button>
        </div>
      ) : (
        <div style={{ padding: '0 20px 16px', fontSize: 12, color: 'var(--fg-3)', lineHeight: 1.6 }}>
          Încă nu sunt întâlniri live programate pentru fluxul tău. Punctele verzi apar
          aici imediat ce sunt anunțate datele.
        </div>
      )}
      <LiveRecordingDialog event={selectedRecording} onClose={() => setSelectedRecording(null)} />
    </div>
  );
};
