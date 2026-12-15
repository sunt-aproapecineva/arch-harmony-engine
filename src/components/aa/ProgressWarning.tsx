import React from 'react';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import { useCourse } from '../../context/CourseContext';
import { courseLessonPath } from '../../lib/navigation';
import type { ModuleProgressWarning } from '../../lib/moduleProgression';

const MAX_ITEMS = 5;

export function progressWarningTitle(warning: ModuleProgressWarning): string {
  const count = warning.items.length;
  return count === 1
    ? 'Ai 1 cerință nefinalizată din modulele anterioare'
    : `Ai ${count} cerințe nefinalizate din modulele anterioare`;
}

export const PROGRESS_WARNING_NOTE =
  'Deocamdată poți continua, dar în scurt timp nu vei mai putea merge mai departe fără toate lecțiile și exercițiile obligatorii finalizate.';

/** Avertizare fără blocare: spune exact ce lipsește și duce direct acolo. */
export const ProgressWarning: React.FC<{ warning: ModuleProgressWarning; style?: React.CSSProperties }> = ({ warning, style }) => {
  const { course } = useCourse();
  const first = warning.items[0];
  if (!first) return null;
  const shown = warning.items.slice(0, MAX_ITEMS);
  const rest = warning.items.length - shown.length;

  return (
    <div
      role="status"
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 24,
        padding: '14px 16px', borderRadius: 12,
        background: 'var(--gold-dim)', border: '1px solid var(--border-hi)',
        ...style,
      }}
    >
      <AlertTriangle size={17} style={{ color: 'var(--gold)', flexShrink: 0, marginTop: 1 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)', marginBottom: 4 }}>
          {progressWarningTitle(warning)}
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--fg-2)', lineHeight: 1.6, margin: '0 0 8px' }}>
          {PROGRESS_WARNING_NOTE}
        </p>
        <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 10px', display: 'grid', gap: 4 }}>
          {shown.map(item => (
            <li key={item.lessonId} style={{ fontSize: 12.5, lineHeight: 1.5 }}>
              <Link
                to={courseLessonPath(course, item.lessonId)}
                style={{ color: 'var(--gold)', textDecoration: 'underline', textUnderlineOffset: 3 }}
              >
                {item.label}
              </Link>
            </li>
          ))}
          {rest > 0 && (
            <li style={{ fontSize: 12, color: 'var(--fg-3)' }}>și încă {rest}</li>
          )}
        </ul>
        <Link
          to={courseLessonPath(course, first.lessonId)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
            borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none',
            background: 'var(--gold)', color: '#0D0907',
          }}
        >
          {first.kind === 'exercise' ? 'Mergi la exercițiu' : 'Mergi la lecție'} <ChevronRight size={12} />
        </Link>
      </div>
    </div>
  );
};
