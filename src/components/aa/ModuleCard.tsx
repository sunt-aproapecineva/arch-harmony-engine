import React from 'react';
import { useNavigate } from '@/lib/router-compat';
import { useCourse } from '../../context/CourseContext';
import { moduleUnlockDate } from '../../lib/flows';
import { courseModulePath } from '../../lib/navigation';
import { motion } from 'framer-motion';
import { Lock, CheckCircle2, ChevronRight, BookOpen, Pencil, AlertTriangle } from 'lucide-react';
import { Module } from '../../lib/types';
import { CuratorUpgrade } from './CuratorUpgrade';
import { showsCuratorUpgrade } from '@/lib/curatorUpgrade';
import type { ModuleProgressWarning } from '@/lib/moduleProgression';

interface Props {
  module: Module;
  progress: number;
  locked: boolean;
  active: boolean;
  index: number;
  lockReason?: 'schedule' | 'progress' | 'loading' | null;
  lockMessage?: string;
  warning?: ModuleProgressWarning | null;
}

export const ModuleCard: React.FC<Props> = ({ module: mod, progress, locked, active, index, lockReason = null, lockMessage = '', warning = null }) => {
  const showWarning = !locked && !!warning && warning.items.length > 0;
  const navigate = useNavigate();
  const { course, courseId, flow } = useCourse();
  const upgradeAvailable = showsCuratorUpgrade(courseId, mod.id, locked && lockReason === 'schedule');
  const unlockAt = moduleUnlockDate(mod, flow);
  const done = progress === 100;

  const borderColor = done
    ? 'rgba(74,222,128,0.4)'
    : active
    ? 'rgba(196,240,228,0.3)'
    : 'var(--border)';

  const statusColor = done ? 'var(--ok)' : active ? 'var(--accent)' : 'var(--gold)';
  // `${statusColor}18` producea `var(--ok)18`, care e CSS invalid: badge-ul rămânea
  // fără fundal și fără bordură. Tokenii au deja variante translucide — le folosim.
  const statusDim = done ? 'var(--ok-dim)' : active ? 'var(--accent-dim)' : 'var(--gold-dim)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      whileHover={!locked ? { y: -2 } : undefined}
      onClick={() => !locked && navigate(courseModulePath(course, mod.id))}
      style={{
        background: 'var(--bg-card)',
        border: `1px solid ${borderColor}`,
        borderRadius: 16,
        padding: 20,
        cursor: locked ? 'not-allowed' : 'pointer',
        opacity: locked && !upgradeAvailable ? 0.55 : 1,
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        boxShadow: active ? '0 0 0 1px rgba(196,240,228,0.1)' : 'none',
      }}
      onMouseEnter={e => {
        if (!locked) (e.currentTarget as HTMLDivElement).style.boxShadow = 'var(--shadow)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = active ? '0 0 0 1px rgba(196,240,228,0.1)' : 'none';
      }}
    >
      {/* Ghost number */}
      <div
        className="font-aboreto"
        style={{
          position: 'absolute', right: -4, bottom: -12, fontSize: 88, lineHeight: 1,
          color: 'rgba(255,255,255,0.03)', fontWeight: 800, userSelect: 'none', pointerEvents: 'none',
        }}
      >
        {mod.order_index}
      </div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Top row */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{
              fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase',
              color: statusColor,
              background: statusDim,
              border: `1px solid var(--border-hi)`,
              padding: '2px 8px', borderRadius: 99,
            }}>
              {mod.etapa}
            </span>
            {active && !done && (
              <span style={{
                fontSize: 10, color: 'var(--accent)', background: 'var(--accent-dim)',
                border: '1px solid rgba(196,240,228,0.2)', padding: '2px 8px', borderRadius: 99, fontWeight: 600,
              }}>
                ÎN CURS
              </span>
            )}
          </div>
          <div style={{ flexShrink: 0 }}>
            {locked
              ? <Lock size={14} style={{ color: 'var(--fg-3)' }} />
              : showWarning
              ? <AlertTriangle size={15} style={{ color: 'var(--gold)' }} aria-label="Cerințe restante" />
              : done
              ? <CheckCircle2 size={16} style={{ color: 'var(--ok)' }} />
              : <ChevronRight size={16} style={{ color: 'var(--fg-3)' }} />
            }
          </div>
        </div>

        {/* Blur ușor pe conținutul modulelor încă blocate — temele viitoare se pot schimba. */}
        <div style={{ filter: locked ? 'blur(0.9px)' : undefined, transition: 'filter 0.2s' }}>
          {/* Title */}
          <h3 className="font-aboreto" style={{ fontSize: 17, color: 'var(--fg)', letterSpacing: '-0.01em', marginBottom: 4, lineHeight: 1.2 }}>
            {mod.title}
          </h3>
          <p style={{ fontSize: 12, color: 'var(--fg-3)', marginBottom: 14 }}>{mod.subtitle}</p>

          {/* Meta */}
          <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--fg-3)' }}>
              <BookOpen size={12} />{mod.lessons.length} lecții
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--fg-3)' }}>
              <Pencil size={12} />{mod.exercises.length} exerciții
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden', marginBottom: 10 }}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.8, delay: index * 0.06 + 0.2, ease: 'easeOut' }}
              style={{
                height: '100%',
                background: done ? 'var(--ok)' : active ? 'var(--accent)' : 'var(--fg-3)',
                borderRadius: 2,
              }}
            />
          </div>
        </div>

        {locked && lockReason === 'progress' && lockMessage && (
          <p style={{ margin: '0 0 12px', fontSize: 11, lineHeight: 1.55, color: 'var(--gold)' }}>
            {lockMessage}
          </p>
        )}

        {showWarning && warning && (
          <div style={{ margin: '0 0 12px', fontSize: 11, lineHeight: 1.55, color: 'var(--gold)' }}>
            <div style={{ fontWeight: 700, marginBottom: 2 }}>Cerințe restante din modulele anterioare:</div>
            {warning.items.slice(0, 3).map(item => (
              <div key={item.lessonId}>• {item.label}</div>
            ))}
            {warning.items.length > 3 && <div>și încă {warning.items.length - 3}</div>}
            <div style={{ color: 'var(--fg-3)', marginTop: 4 }}>
              În scurt timp nu vei mai putea merge mai departe fără ele.
            </div>
          </div>
        )}

        {/* CTA button row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          {upgradeAvailable ? <CuratorUpgrade module={mod} /> : locked ? (
            <div
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '6px 14px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--fg-3)', cursor: 'not-allowed', userSelect: 'none',
              }}
            >
              <Lock size={11} />
              {lockReason === 'loading'
                ? 'Se verifică progresul…'
                : lockReason === 'progress'
                  ? 'Finalizează modulele anterioare'
                  : unlockAt
                    ? `Se deblochează ${unlockAt.toLocaleDateString('ro-RO', { day: 'numeric', month: 'short' })}`
                    : 'Indisponibil'}
            </div>
          ) : (
            <div
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '6px 14px', borderRadius: 8, fontSize: 11, fontWeight: 700,
                background: done ? 'rgba(74,222,128,0.1)' : 'rgba(196,240,228,0.1)',
                border: `1px solid ${done ? 'rgba(74,222,128,0.25)' : 'rgba(196,240,228,0.25)'}`,
                color: done ? 'var(--ok)' : 'var(--accent)',
              }}
            >
              {done ? 'Revizuiește' : 'Continuă'}
              <ChevronRight size={11} />
            </div>
          )}
          <span style={{ fontSize: 10, color: 'var(--fg-3)' }}>{mod.saptamana}</span>
        </div>
      </div>
    </motion.div>
  );
};
