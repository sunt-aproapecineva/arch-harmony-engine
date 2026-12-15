// @ts-nocheck
import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, Link } from '@/lib/router-compat';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, CheckCircle2, FileText, Play,
  ExternalLink, ChevronDown, Lock, ClipboardList, ArrowRight,
  Pencil, Clock, BookOpen, Hand,
} from 'lucide-react';
import { useCourse } from '../context/CourseContext';
import { courseDashboardPath, courseModulePath, courseLessonPath, courseQuizPath, courseDocumentsPath, courseMaterialsPath } from '../lib/navigation';
import { moduleUnlockDate } from '../lib/flows';
import { Lesson, Module } from '../lib/types';
import { useProgress } from '../hooks/useProgress';
import { Confetti } from '../components/aa/Confetti';
import { useAuthContext } from '../context/AuthContext';
import { logActivity, logActivityOnce } from '../lib/activity';
import { ExerciseBlock } from '../components/exercises/ExerciseBlock';
import { flushExerciseResponse, getStoredExerciseResponse } from '../lib/exerciseSync';
import { hasCompletedOnboarding } from '../lib/access';
import { formatLessonNumber, formatExerciseNumber, formatExerciseTitle } from '../lib/lessonNumbering';
import { useLessonNote } from '../hooks/useLessonNote';
import { YouTubePlayer } from '../components/aa/YouTubePlayer';
import { getVisibleLessons } from '../lib/lessonVisibility';
import { isExerciseResponseComplete } from '../lib/exerciseCompletion';
import { isOptionalExercise } from '../lib/moduleProgression';
import { ProgressWarning } from '../components/aa/ProgressWarning';


function isTrackableTimelineItem(lesson: Lesson): boolean {
  return lesson.type === 'exercise' || !!(
    lesson.video_url?.trim() ||
    (lesson as any).video_url_2?.trim()
  );
}

function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /youtu\.be\/([^?&]+)/,
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtube\.com\/embed\/([^?&]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

// ─── Sidebar lesson list ──────────────────────────────────────────────────────
/**
 * Cuprinsul modulului, lângă lecție.
 *
 * Înainte: 220px lățime, titluri retezate la elipsă („1. Când Angajezi: Semnal…"),
 * un „ex" criptic lipit în dreapta și niciun indiciu de progres. Elementul își rata
 * scopul — să știi unde ești și cât a mai rămas.
 */
const LessonSidebar: React.FC<{
  module: Module;
  currentId: string;
  isCompleted: (id: string) => boolean;
}> = ({ module, currentId, isCompleted }) => {
  const navigate = useNavigate();
  const { course } = useCourse();

  // Sidebar-ul respectă aceeași regulă de vizibilitate: lecțiile video
  // nepublicate și exercițiile lor nu apar nici aici.
  const items = getVisibleLessons(module);
  const trackable = items.filter((l: any) => l.type === 'exercise' || !!(l.video_url && String(l.video_url).trim()));
  const done = trackable.filter((l: any) => isCompleted(l.id)).length;
  const pct = trackable.length ? Math.round((done / trackable.length) * 100) : 0;

  return (
    <nav
      aria-label={`Lecțiile din ${module.title}`}
      style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 16, position: 'sticky', top: 72, overflow: 'hidden',
      }}
    >
      {/* Antet: unde ești și cât ai făcut din modul. */}
      <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--border)' }}>
        <div className="font-aboreto" style={{ fontSize: 9.5, letterSpacing: '0.14em', color: 'var(--gold)', textTransform: 'uppercase' }}>
          {module.etapa}
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--fg)', fontWeight: 600, lineHeight: 1.35, margin: '5px 0 10px' }}>
          {module.title}
        </div>
        <div className="progress-bar" style={{ marginBottom: 6 }}>
          <div style={{ height: '100%', width: `${pct}%`, background: 'var(--accent)', borderRadius: 2, transition: 'width 0.6s ease' }} />
        </div>
        <div style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>
          {done} din {trackable.length} parcurse
        </div>
      </div>

      <ol style={{ listStyle: 'none', margin: 0, padding: 6, display: 'flex', flexDirection: 'column', gap: 1 }}>
        {items.map((l: Lesson) => {
          const isActive = l.id === currentId;
          const isDone = isCompleted(l.id);
          const isExercise = l.type === 'exercise';
          const accent = isExercise ? 'var(--gold)' : 'var(--accent)';
          return (
            <li key={l.id}>
              <button
                onClick={() => navigate(courseLessonPath(course, l.id))}
                aria-current={isActive ? 'true' : undefined}
                style={{
                  width: '100%', display: 'flex', alignItems: 'flex-start', gap: 10,
                  padding: '9px 10px', borderRadius: 10, cursor: 'pointer', textAlign: 'left',
                  background: isActive ? (isExercise ? 'var(--gold-dim)' : 'var(--accent-dim)') : 'transparent',
                  border: `1px solid ${isActive ? 'var(--border-hi)' : 'transparent'}`,
                  transition: 'background 0.15s, border-color 0.15s',
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--bg-3)'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{ flexShrink: 0, marginTop: 1, display: 'grid', placeItems: 'center', width: 16, height: 16 }}>
                  {isDone
                    ? <CheckCircle2 size={14} style={{ color: 'var(--ok)' }} />
                    : <span style={{
                        width: 13, height: 13,
                        borderRadius: isExercise ? 4 : '50%',
                        border: `1.5px solid ${isActive ? accent : 'var(--border-hi)'}`,
                      }} />}
                </span>

                <span style={{ flex: 1, minWidth: 0 }}>
                  {/* Titlul se încadrează pe două rânduri în loc să fie retezat: un
                      cuprins din care nu poți citi titlurile nu e un cuprins. */}
                  <span style={{
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                    overflow: 'hidden', fontSize: 12, lineHeight: 1.4,
                    color: isActive ? 'var(--fg)' : isDone ? 'var(--fg-3)' : 'var(--fg-2)',
                    fontWeight: isActive ? 600 : 400,
                  }}>
                    <span style={{ color: 'var(--fg-3)', fontVariantNumeric: 'tabular-nums' }}>{formatLessonNumber(module, l)}</span>{' · '}
                    {l.title.replace(/^Exercițiul\s+\d+\.\d+\s*[·:–-]\s*/i, '')}
                  </span>

                  {/* „ex" era criptic. Spunem ce e, cu cuvinte. */}
                  {isExercise && (
                    <span style={{
                      display: 'inline-block', marginTop: 4, fontSize: 9,
                      fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                      color: 'var(--gold)', background: 'var(--gold-dim)',
                      border: '1px solid var(--border)', padding: '2px 7px', borderRadius: 99,
                    }}>
                      Exercițiu
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

const NavButtons: React.FC<{
  prev: Lesson | null;
  next: Lesson | null;
  nextModuleLesson: Lesson | null;
  nextModuleTitle: string | undefined;
  nextModuleLocked?: boolean;
  module: Module;
}> = ({ prev, next, nextModuleLesson, nextModuleTitle, nextModuleLocked = false, module }) => {
  const navigate = useNavigate();
  const { course } = useCourse();
  return (
    <div style={{ display: 'flex', alignItems: 'stretch', gap: 12, paddingTop: 20, borderTop: '1px solid var(--border)' }}>
      <div style={{ flex: 1 }}>
        {prev ? (
          <button onClick={() => navigate(courseLessonPath(course, prev.id))} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, cursor: 'pointer', textAlign: 'left', transition: 'border-color 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-hi)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
            <ChevronLeft size={16} style={{ color: 'var(--fg-3)', flexShrink: 0 }} />
            <span>
              <div style={{ fontSize: 10, color: 'var(--fg-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>Anterior</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--fg)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>{prev.title}</div>
            </span>
          </button>
        ) : (
          <button onClick={() => navigate(courseModulePath(course, module.id))} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, cursor: 'pointer', transition: 'border-color 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-hi)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
            <ChevronLeft size={16} style={{ color: 'var(--fg-3)' }} />
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--fg-2)' }}>Înapoi la modul</span>
          </button>
        )}
      </div>
      <div style={{ flex: 1 }}>
        {next ? (
          <button onClick={() => navigate(courseLessonPath(course, next.id))} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, padding: '12px 14px', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, cursor: 'pointer', textAlign: 'right', transition: 'border-color 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-hi)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
            <span>
              <div style={{ fontSize: 10, color: 'var(--fg-3)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>
                {next.type === 'exercise' ? 'Exercițiu următor' : 'Lecție următoare'}
              </div>
              <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--fg)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>{next.title}</div>
            </span>
            <ChevronRight size={16} style={{ color: 'var(--fg-3)', flexShrink: 0 }} />
          </button>
        ) : nextModuleLesson ? (
          <button onClick={() => { if (!nextModuleLocked) navigate(courseLessonPath(course, nextModuleLesson.id)); }} disabled={nextModuleLocked} title={nextModuleLocked ? 'Finalizează mai întâi lecțiile și exercițiile obligatorii anterioare' : undefined} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 10, padding: '12px 14px', background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)', borderRadius: 10, cursor: nextModuleLocked ? 'not-allowed' : 'pointer', opacity: nextModuleLocked ? 0.55 : 1, textAlign: 'right', transition: 'background 0.15s' }}
            onMouseEnter={e => { if (!nextModuleLocked) e.currentTarget.style.background = 'rgba(196,240,228,0.18)'; }}
            onMouseLeave={e => (e.currentTarget.style.background = 'var(--accent-dim)')}>
            <span>
              <div style={{ fontSize: 10, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2 }}>{nextModuleLocked ? 'Modul următor blocat' : 'Modul următor'}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--fg)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>{nextModuleLocked ? 'Finalizează modulele anterioare' : nextModuleTitle}</div>
            </span>
            {nextModuleLocked ? <Lock size={16} style={{ color: 'var(--fg-3)' }} /> : <ChevronRight size={16} style={{ color: 'var(--accent)', flexShrink: 0 }} />}
          </button>
        ) : null}
      </div>
    </div>
  );
};

// ─── Complete Button ──────────────────────────────────────────────────────────
const CompleteButton: React.FC<{
  done: boolean;
  justCompleted: boolean;
  completing: boolean;
  showConfetti: boolean;
  onComplete: () => void;
  onConfettiDone: () => void;
  onUndo?: () => void;
  isExercise?: boolean;
}> = ({ done, justCompleted, completing, showConfetti, onComplete, onConfettiDone, onUndo, isExercise }) => (
  <div style={{ position: 'relative' }}>
    {showConfetti && <Confetti onDone={onConfettiDone} />}
    <AnimatePresence mode="wait">
      {done || justCompleted ? (
        <motion.div key="done" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.25)', borderRadius: 12, color: 'var(--ok)', fontSize: 14, fontWeight: 600 }}>
          <CheckCircle2 size={18} />
          <span style={{ flex: 1 }}>{isExercise ? 'Exercițiu finalizat' : 'Lecție finalizată'}</span>
          {onUndo && (
            <button
              onClick={onUndo}
              disabled={completing}
              style={{ background: 'none', border: 'none', color: 'var(--fg-3)', fontSize: 12, cursor: completing ? 'not-allowed' : 'pointer', textDecoration: 'underline', padding: 0 }}
            >
              Anulează finalizarea
            </button>
          )}
        </motion.div>
      ) : (
        <motion.button key="btn" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          disabled={completing} onClick={onComplete}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '14px 24px', background: isExercise ? 'var(--gold)' : 'var(--accent)', color: '#0D0907', border: 'none', borderRadius: 12, cursor: completing ? 'not-allowed' : 'pointer', fontSize: 14, fontWeight: 700, opacity: completing ? 0.7 : 1, transition: 'filter 0.15s' }}
          onMouseEnter={e => { if (!completing) (e.currentTarget as HTMLButtonElement).style.filter = 'brightness(1.08)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.filter = ''; }}>
          {completing
            ? <span style={{ width: 16, height: 16, border: '2px solid #0D0907', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
            : <CheckCircle2 size={18} />}
          {completing ? 'Se salvează...' : isExercise ? 'Marchează exercițiul ca finalizat' : 'Marchează ca Finalizat'}
        </motion.button>
      )}
    </AnimatePresence>
  </div>
);

// ─── Main LessonPage ──────────────────────────────────────────────────────────
export const LessonPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { course, courseId, modules, flow } = useCourse();
  const { markComplete, unmarkComplete, markExerciseComplete, unmarkExerciseComplete, isCompleted, getModuleAccess } = useProgress();
  const { user } = useAuthContext();
  const [completing, setCompleting] = useState(false);
  const [justCompletedLessonId, setJustCompletedLessonId] = useState<string | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);
  const completeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCompleting(false);
    setJustCompletedLessonId(null);
    setShowConfetti(false);
    setCompleteError(null);
  }, [id]);

  // Activity signal: a student who reads lessons is active even if they never
  // press "finalizat". Throttled to once/day per lesson & module.
  useEffect(() => {
    if (!user || !id) return;
    const l = modules.flatMap(m => m.lessons).find(x => x.id === id);
    if (!l) return;
    logActivityOnce(`view_${id}`, {
      userId: user.id, userEmail: user.email, userName: user.full_name,
      type: 'lesson_view',
      label: `${user.full_name} a deschis "${l.title}"`,
      data: { lessonId: l.id, lessonTitle: l.title, moduleId: l.module_id },
    });
    logActivityOnce(`module_${l.module_id}`, {
      userId: user.id, userEmail: user.email, userName: user.full_name,
      type: 'module_view',
      label: `${user.full_name} lucrează la un modul`,
      data: { moduleId: l.module_id },
    });
  }, [user, id]);

  const { note, setNote, status: noteStatus } = useLessonNote(user?.id, id);
  const [notesOpen, setNotesOpen] = useState(false);

  let lesson: Lesson | null = null;
  let module: Module | null = null;
  let lessonIndex = -1;

  for (const mod of modules) {
    const idx = mod.lessons.findIndex(l => l.id === id);
    if (idx !== -1) { lesson = mod.lessons[idx]; module = mod; lessonIndex = idx; break; }
  }

  if (!lesson || !module) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 240 }}>
        <p style={{ color: 'var(--fg-3)' }}>Lecția nu a fost găsită.</p>
      </div>
    );
  }

  // Quiz lock
  const quizDone = hasCompletedOnboarding(user, courseId);
  if (!quizDone) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400, padding: 24 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 420, textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: 'rgba(196,240,228,0.1)', border: '1px solid rgba(196,240,228,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <ClipboardList size={28} style={{ color: 'var(--accent)' }} />
          </div>
          <h2 className="font-aboreto" style={{ fontSize: 20, color: 'var(--fg)', marginBottom: 10 }}>Completează formularul de acces</h2>
          <p style={{ fontSize: 14, color: 'var(--fg-3)', lineHeight: 1.65, marginBottom: 24 }}>Trebuie să completezi formularul de onboarding înainte de a accesa lecțiile.</p>
          <button onClick={() => navigate(courseQuizPath(course))} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '11px 24px', background: 'var(--accent)', color: '#0D0907', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>
            Completează acum <ArrowRight size={15} />
          </button>
        </motion.div>
      </div>
    );
  }

  // Module lock
  const moduleIdx = modules.findIndex(m => m.id === module!.id);
  const moduleAccess = getModuleAccess(moduleIdx);
  if (moduleAccess.locked) {
    const unlockAt = moduleAccess.reason === 'schedule' ? moduleUnlockDate(module, flow) : null;
    const unlockDate = unlockAt
      ? unlockAt.toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' })
      : null;
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 400, padding: 24 }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ maxWidth: 420, textAlign: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: 18, background: 'var(--gold-dim)', border: '1px solid rgba(201,169,110,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
            <Lock size={26} style={{ color: 'var(--gold)' }} />
          </div>
          <h2 className="font-aboreto" style={{ fontSize: 20, color: 'var(--fg)', marginBottom: 10 }}>Modul blocat</h2>
          <p style={{ fontSize: 14, color: 'var(--fg-3)', lineHeight: 1.65, marginBottom: 24 }}>
            {moduleAccess.reason === 'loading'
              ? 'Se verifică progresul…'
              : moduleAccess.reason === 'progress'
                ? <>Finalizează toate lecțiile și exercițiile obligatorii anterioare. <strong style={{ color: 'var(--gold)' }}>{moduleAccess.message}</strong></>
                : unlockDate
                  ? <>Modulul <strong style={{ color: 'var(--fg-2)' }}>{module.title}</strong> se deblochează pe <strong style={{ color: 'var(--gold)' }}>{unlockDate}</strong>.</>
                  : <>Modulul este încă indisponibil.</>}
          </p>
          <button onClick={() => navigate(courseDashboardPath(course))} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', color: 'var(--fg-2)', borderRadius: 10, cursor: 'pointer', fontSize: 13 }}>
            <ChevronLeft size={14} /> Înapoi la dashboard
          </button>
        </motion.div>
      </div>
    );
  }

  const done = isCompleted(lesson.id);
  // Navigarea și progresul folosesc DOAR lecțiile vizibile: o lecție video
  // nepublicată și exercițiul ei nu apar nici în „Înapoi/Înainte", nici în
  // numărătoarea de progres — altfel elevul ajungea din butonul „Înainte" pe
  // lecții ascunse, iar modulul nu ajungea niciodată la 100%.
  const timelineLessons = getVisibleLessons(module);
  const timelineIndex = timelineLessons.findIndex(l => l.id === lesson.id);
  const prevLesson = timelineIndex > 0 ? timelineLessons[timelineIndex - 1] : null;
  const nextLesson = timelineIndex >= 0 && timelineIndex < timelineLessons.length - 1 ? timelineLessons[timelineIndex + 1] : null;
  const moduleIndex = modules.findIndex(m => m.id === module!.id);
  const nextModule = moduleIndex < modules.length - 1 ? modules[moduleIndex + 1] : null;
  const nextModuleLesson = nextModule ? getVisibleLessons(nextModule)[0] || null : null;
  const nextModuleLocked = nextModule ? getModuleAccess(moduleIndex + 1).locked : false;

  const trackableLessons = timelineLessons.filter(isTrackableTimelineItem);
  const completedCount = trackableLessons.filter(l => isCompleted(l.id)).length;
  const totalCount = trackableLessons.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleComplete = async () => {
    if (done || completing) return;
    setCompleteError(null);
    setCompleting(true);
    try {
      if (lesson!.type === 'exercise' && lesson!.exercise_id) {
        const userDraft = user?.id ? getStoredExerciseResponse(`aa_ex_${user.id}_${lesson!.exercise_id}`) : null;
        const anonDraft = getStoredExerciseResponse(`aa_ex_anon_${lesson!.exercise_id}`);
        const exerciseDraft = userDraft ?? anonDraft;
        if (exerciseDraft === null) {
          throw new Error('Completează exercițiul înainte să îl marchezi ca finalizat.');
        }
        if (!isExerciseResponseComplete(lesson!.exercise_id, exerciseDraft)) {
          throw new Error('Completează toate câmpurile exercițiului înainte de finalizare. Rândurile începute trebuie completate integral.');
        }
        await flushExerciseResponse(lesson!.exercise_id, exerciseDraft);
      }
      await markComplete(lesson!.id);
      if (lesson!.type === 'exercise' && lesson!.exercise_id) {
        await markExerciseComplete(lesson!.exercise_id);
      }
      setJustCompletedLessonId(lesson!.id);
      setShowConfetti(true);
      if (user && lesson) {
        logActivity({
          userId: user.id, userEmail: user.email, userName: user.full_name,
          type: lesson.type === 'exercise' ? 'exercise_complete' : 'lesson_complete',
          label: lesson.type === 'exercise'
            ? `${user.full_name} a finalizat exercițiul "${lesson.title}"`
            : `${user.full_name} a finalizat "${lesson.title}"`,
          data: { lessonId: lesson.id, lessonTitle: lesson.title, moduleId: lesson.module_id, exerciseId: lesson.exercise_id || '' },
        });
      }
    } catch (err: any) {
      setJustCompletedLessonId(null);
      setCompleteError(err?.message || 'Eroare la salvare. Încearcă din nou.');
    } finally {
      setCompleting(false);
    }
  };

  const handleUndoComplete = async () => {
    if (completing) return;
    setCompleteError(null);
    setCompleting(true);
    try {
      await unmarkComplete(lesson!.id);
      if (lesson!.type === 'exercise' && lesson!.exercise_id) {
        await unmarkExerciseComplete(lesson!.exercise_id);
      }
      setJustCompletedLessonId(null);
      setShowConfetti(false);
    } catch (err: any) {
      setCompleteError(err?.message || 'Nu am putut anula finalizarea.');
    } finally {
      setCompleting(false);
    }
  };

  const isExercise = lesson.type === 'exercise';
  const youtubeId = !isExercise ? getYouTubeId(lesson.video_url) : null;
  const youtubeId2 = !isExercise ? getYouTubeId((lesson as any).video_url_2 || '') : null;
  const justCompleted = justCompletedLessonId === lesson.id;
  const scopedShowConfetti = showConfetti && justCompleted;

  // ── EXERCISE PAGE ──────────────────────────────────────────────────────────
  if (isExercise && lesson.exercise_id) {
    const exNumber = formatExerciseNumber(module, lesson);

    return (
      <div style={{ minHeight: '100%', background: 'var(--bg)', position: 'relative' }}>
        {/* Top accent line */}
        <div style={{ height: 3, background: 'linear-gradient(90deg, var(--gold), rgba(201,169,110,0.3))', position: 'absolute', top: 0, left: 0, right: 0 }} />

        <div style={{ maxWidth: 1060, margin: '0 auto', padding: '40px 24px 60px' }}>
          {moduleAccess.warning && <ProgressWarning warning={moduleAccess.warning} style={{ marginBottom: 16 }} />}
          {/* Breadcrumb */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--fg-3)', marginBottom: 16, flexWrap: 'wrap' }}>
            <Link to={courseDashboardPath(course)} style={{ color: 'var(--fg-3)', transition: 'color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg)')} onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-3)')}>
              Dashboard
            </Link>
            <ChevronRight size={12} />
            <Link to={courseModulePath(course, module.id)} style={{ color: 'var(--fg-3)', transition: 'color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg)')} onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-3)')}>
              {module.title}
            </Link>
            <ChevronRight size={12} />
            <span style={{ color: 'var(--fg)' }}>Exercițiul {exNumber}</span>
          </div>

          {/* Progress bar */}
          <div style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--fg-3)', marginBottom: 6 }}>
              <span>Exercițiul {exNumber} · {module.title}</span>
              <span style={{ color: progressPct === 100 ? 'var(--ok)' : 'var(--gold)' }}>{progressPct}%</span>
            </div>
            <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${progressPct}%` }} transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                style={{ height: '100%', background: progressPct === 100 ? 'var(--ok)' : 'var(--gold)', borderRadius: 2 }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
            {/* Main exercise content */}
            <div style={{ flex: 1, minWidth: 0 }}>
              {/* Exercise header card */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
                style={{ background: 'var(--bg-card)', border: '1px solid rgba(201,169,110,0.25)', borderRadius: 20, padding: '28px 28px 24px', marginBottom: 24, position: 'relative', overflow: 'hidden' }}>
                {/* Ghost number */}
                <div className="font-aboreto" style={{ position: 'absolute', right: -8, top: -8, fontSize: 120, lineHeight: 1, color: 'rgba(201,169,110,0.06)', fontWeight: 800, userSelect: 'none', pointerEvents: 'none' }}>
                  {exNumber}
                </div>

                <div style={{ position: 'relative', zIndex: 1 }}>
                  {/* Badges */}
                  <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--gold)', background: 'var(--gold-dim)', border: '1px solid rgba(201,169,110,0.25)', padding: '4px 12px', borderRadius: 99 }}>
                      <Pencil size={10} /> Exercițiu practic {exNumber}
                    </span>
                    {isOptionalExercise(lesson.exercise_id) && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', fontSize: 10, color: 'var(--fg-2)', background: 'var(--bg-3)', border: '1px solid var(--border)', padding: '4px 10px', borderRadius: 99, fontWeight: 600 }}>
                        Opțional
                      </span>
                    )}
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 10, color: 'var(--fg-3)', background: 'var(--bg-3)', border: '1px solid var(--border)', padding: '4px 10px', borderRadius: 99 }}>
                      <Clock size={10} /> {lesson.duration_min} min
                    </span>
                    {(done || justCompleted) && (
                      <span style={{ fontSize: 10, color: 'var(--ok)', background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.25)', padding: '4px 10px', borderRadius: 99, fontWeight: 700 }}>
                        ✓ Finalizat
                      </span>
                    )}
                  </div>

                  <h1 className="font-aboreto" style={{ fontSize: 'clamp(1.4rem, 3vw, 2rem)', color: 'var(--fg)', lineHeight: 1.1, marginBottom: 14, letterSpacing: '-0.01em' }}>
                    {formatExerciseTitle(module, lesson)}
                  </h1>
                  <p style={{ fontSize: 14, color: 'var(--fg-3)', lineHeight: 1.7 }}>{lesson.description}</p>
                </div>
              </motion.div>

              {/* Exercise content */}
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 }}
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20, padding: '28px 28px', marginBottom: 24 }}>
                <ExerciseBlock exerciseId={lesson.exercise_id} />
              </motion.div>

              {/* Complete + nav */}
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
                <div ref={completeRef} style={{ marginBottom: 24 }}>
                  <CompleteButton
                    done={done} justCompleted={justCompleted} completing={completing}
                    showConfetti={scopedShowConfetti} onComplete={handleComplete} onUndo={handleUndoComplete}
                    onConfettiDone={() => setShowConfetti(false)} isExercise
                  />
                  {completeError && (
                    <p style={{ marginTop: 10, fontSize: 13, color: 'var(--error)' }}>{completeError}</p>
                  )}
                </div>
                <NavButtons prev={prevLesson} next={nextLesson} nextModuleLesson={nextModuleLesson} nextModuleTitle={nextModule?.title} nextModuleLocked={nextModuleLocked} module={module} />
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="aa-lesson-aside">
              <LessonSidebar module={module} currentId={lesson.id} isCompleted={isCompleted} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── VIDEO LESSON PAGE ──────────────────────────────────────────────────────
  return (
    <div className="aa-lesson-page" style={{ margin: '0 auto', padding: '32px 24px' }}>
      {moduleAccess.warning && <ProgressWarning warning={moduleAccess.warning} style={{ marginBottom: 16 }} />}
          {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--fg-3)', marginBottom: 12, flexWrap: 'wrap' }}>
        <Link to={courseDashboardPath(course)} style={{ color: 'var(--fg-3)', transition: 'color 0.15s' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg)')} onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-3)')}>
          Dashboard
        </Link>
        <ChevronRight size={12} />
        <Link to={courseModulePath(course, module.id)} style={{ color: 'var(--fg-3)', transition: 'color 0.15s' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg)')} onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-3)')}>
          {module.title}
        </Link>
        <ChevronRight size={12} />
        <span style={{ color: 'var(--fg)' }}>Lecția {formatLessonNumber(module, lesson)}</span>
      </div>

      {/* Progress bar */}
      <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--fg-3)', marginBottom: 6 }}>
          <span>Lecția {formatLessonNumber(module, lesson)} · {module.title}</span>
          <span style={{ color: progressPct === 100 ? 'var(--ok)' : 'var(--accent)' }}>{progressPct}%</span>
        </div>
        <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, overflow: 'hidden' }}>
          <motion.div initial={{ width: 0 }} animate={{ width: `${progressPct}%` }} transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
            style={{ height: '100%', background: progressPct === 100 ? 'var(--ok)' : 'var(--accent)', borderRadius: 2 }} />
        </div>
      </motion.div>

      {/* `flexDirection: 'column'` inline BĂTEA clasa `lg:flex-row`: stilul inline
          câștigă mereu în fața claselor, deci pe desktop cuprinsul cădea dedesubt,
          sub butoanele de navigare. Direcția stă acum în CSS. */}
      <div className="aa-lesson-layout" style={{ display: 'flex' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Video / Welcome card */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', marginBottom: 24, boxShadow: 'var(--shadow)' }}>
            {lesson.id === 'l-0-1' ? (
              <div style={{ padding: '36px 32px', background: 'linear-gradient(135deg, rgba(196,240,228,0.08) 0%, rgba(201,169,110,0.08) 100%)', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)' }}>
                    <Hand size={24} style={{ color: 'var(--accent)' }} />
                  </div>
                  <div>
                    <p className="font-aboreto" style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 4 }}>Bun venit în practicum</p>
                    <h2 style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', color: 'var(--fg)', lineHeight: 1.2, fontWeight: 600 }}>Ne bucurăm că ești aici.</h2>
                  </div>
                </div>
                <div style={{ fontSize: 14, color: 'var(--fg-2)', lineHeight: 1.8 }}>
                  <p style={{ marginBottom: 14 }}>
                    În următoarele 8 săptămâni vei construi, pas cu pas, arhitectura afacerii tale: de la claritatea rolurilor și proceselor, până la KPI-urile și obiceiurile de conducere care îți permit să ieși treptat din operațional.
                  </p>
                  <p style={{ marginBottom: 14 }}>
                    Fiecare lecție și exercițiu sunt gândite ca să lucrezi direct pe firma ta — nu teorie în aer. Completează-le în ordine, fă-ți notițele aici în platformă și folosește documentele oficiale pentru a pune totul în practică.
                  </p>
                  <p>
                    Dacă ai întrebări, sesiunile live de grup și supervizorul tău sunt alături de tine. Succes — să începem construcția!
                  </p>
                </div>
              </div>
            ) : null}
            {/* Lecția de bun venit (l-0-1) are și card de întâmpinare, și video —
                cardul stă deasupra, playerul dedesubt, în același container. */}
            {lesson.id === 'l-0-1' && youtubeId && (
              <YouTubePlayer videoId={youtubeId} title={lesson.title} />
            )}
            {lesson.id !== 'l-0-1' && (
              youtubeId ? (
                <YouTubePlayer videoId={youtubeId} title={lesson.title} />
              ) : (
                <div style={{ position: 'relative', paddingTop: '56.25%' }}>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, background: 'linear-gradient(135deg, var(--bg-2) 0%, var(--bg-3) 100%)', padding: 32, textAlign: 'center' }}>
                    <div style={{ width: 64, height: 64, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)' }}>
                      <Play size={24} style={{ color: 'var(--accent)', marginLeft: 4 }} />
                    </div>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent)', marginBottom: 8 }}>Video în curs de adăugare</p>
                      <p style={{ fontSize: 13, color: 'var(--fg-3)', lineHeight: 1.6, maxWidth: 380 }}>{lesson.description}</p>
                    </div>
                  </div>
                </div>
              )
            )}
          </motion.div>

          {youtubeId2 && lesson.id !== 'l-0-1' && (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.05 }}
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden', marginBottom: 24, boxShadow: 'var(--shadow)' }}>
              <YouTubePlayer videoId={youtubeId2} title={`${lesson.title} — partea 2`} />

            </motion.div>
          )}

          {/* Lesson info */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.1 }} style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--fg-3)', background: 'var(--bg-3)', border: '1px solid var(--border)', padding: '3px 10px', borderRadius: 99 }}>
                <BookOpen size={10} /> Lecția {formatLessonNumber(module, lesson)}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, color: 'var(--accent)', background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)', padding: '3px 10px', borderRadius: 99 }}>
                <Clock size={10} /> {lesson.duration_min} min
              </span>
              {(done || justCompleted) && (
                <span style={{ fontSize: 11, color: 'var(--ok)', background: 'rgba(74,222,128,0.12)', border: '1px solid rgba(74,222,128,0.25)', padding: '3px 10px', borderRadius: 99, fontWeight: 600 }}>✓ Finalizat</span>
              )}
            </div>
            <h1 className="font-aboreto" style={{ fontSize: 'clamp(1.4rem,3vw,2rem)', color: 'var(--fg)', lineHeight: 1.15, marginBottom: 12 }}>{lesson.title}</h1>
            <p style={{ fontSize: 14, color: 'var(--fg-3)', lineHeight: 1.7 }}>{lesson.description}</p>
          </motion.div>

          {lesson.pdf_url && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} style={{ marginBottom: 20 }}>
              <a href={lesson.pdf_url} target="_blank" rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 16px', borderRadius: 10, background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)', color: 'var(--accent)', fontSize: 12, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', transition: 'background 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(196,240,228,0.18)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'var(--accent-dim)')}>
                <FileText size={14} /> Descarcă PDF <ExternalLink size={12} />
              </a>
            </motion.div>
          )}

          {/* Documents section — official AA templates attached to lesson */}
          {(lesson as any).documents && (lesson as any).documents.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
              style={{ marginBottom: 24, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, padding: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <FileText size={14} style={{ color: '#C9A96E' }} />
                <span className="font-aboreto" style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#C9A96E' }}>
                  Documente Oficiale
                </span>
                <div style={{ flex: 1, height: 1, background: 'rgba(201,169,110,0.18)' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(lesson as any).documents.map((d: any) => (
                  <div key={d.url} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 12px', borderRadius: 10,
                    background: 'var(--bg-3)', border: '1px solid var(--border)',
                  }}>
                    <div style={{
                      width: 34, height: 34, flexShrink: 0, borderRadius: 7,
                      background: 'rgba(201,169,110,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span className="font-aboreto" style={{ fontSize: 9, fontWeight: 700, color: '#C9A96E' }}>
                        {d.docNumber}
                      </span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg)', marginBottom: 2 }}>
                        {d.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--fg-3)' }}>
                        {d.description}
                      </div>
                    </div>
                    <a href={d.url} target="_blank" rel="noopener noreferrer"
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '7px 12px', fontSize: 11, fontWeight: 700,
                        borderRadius: 8, textDecoration: 'none',
                        background: '#C9A96E', color: '#1C1410',
                        whiteSpace: 'nowrap',
                      }}>
                      <FileText size={11} /> Descarcă PDF
                    </a>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)', fontSize: 11, color: 'var(--fg-3)' }}>
                Poți completa aceste documente direct pe platformă din pagina <a href={courseDocumentsPath(course)} style={{ color: '#C9A96E', textDecoration: 'underline' }}>Documente</a>.
              </div>
            </motion.div>
          )}


          {/* Complete button */}
          <motion.div ref={completeRef} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ marginBottom: 24 }}>
            <CompleteButton done={done} justCompleted={justCompleted} completing={completing} showConfetti={scopedShowConfetti} onComplete={handleComplete} onUndo={handleUndoComplete} onConfettiDone={() => setShowConfetti(false)} />
            {completeError && (
              <p style={{ marginTop: 10, fontSize: 13, color: 'var(--error)' }}>{completeError}</p>
            )}
          </motion.div>

          {/* Notes */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 12, marginBottom: 24, overflow: 'hidden' }}>
            <button onClick={() => setNotesOpen(v => !v)}
              style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'space-between', padding: '13px 16px', background: 'none', border: 'none', cursor: 'pointer', transition: 'background 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-3)')} onMouseLeave={e => (e.currentTarget.style.background = 'none')}>
              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--fg)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>📝</span> Notițele mele
                {note && <span style={{ fontSize: 10, color: 'var(--accent)', background: 'var(--accent-dim)', padding: '1px 6px', borderRadius: 4, fontWeight: 600 }}>Salvat</span>}
              </span>
              <ChevronDown size={15} style={{ color: 'var(--fg-3)', transform: notesOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
            </button>
            <AnimatePresence initial={false}>
              {notesOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
                  <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--border)' }}>
                    <textarea value={note} onChange={e => setNote(e.target.value)} rows={4}
                      placeholder="Notițele tale pentru această lecție..."
                      style={{ width: '100%', marginTop: 12, padding: '10px 12px', fontSize: 13, lineHeight: 1.6, resize: 'vertical', background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--fg)', boxSizing: 'border-box', transition: 'border-color 0.15s' }}
                      onFocus={e => (e.target.style.borderColor = 'rgba(196,240,228,0.35)')}
                      onBlur={e => (e.target.style.borderColor = 'var(--border)')} />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 10 }}>
                      {noteStatus === 'saving' ? (
                        <span style={{ fontSize: 11, color: 'var(--fg-3)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1s ease-in-out infinite' }} />
                          Se salvează…
                        </span>
                      ) : noteStatus === 'saved' ? (
                        <span style={{ fontSize: 11, color: 'var(--ok)', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <CheckCircle2 size={12} /> Salvat automat în cloud
                        </span>
                      ) : noteStatus === 'error' ? (
                        <span style={{ fontSize: 11, color: 'var(--error)' }}>Eroare la salvare — retrimit</span>
                      ) : (
                        <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>{note ? `${note.length} caractere · autosave activ` : 'Se salvează automat pe măsură ce scrii'}</span>
                      )}
                      <a href={courseMaterialsPath(course)} style={{ fontSize: 11, color: 'var(--accent)', textDecoration: 'none' }}>
                        Toate notițele →
                      </a>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          <NavButtons prev={prevLesson} next={nextLesson} nextModuleLesson={nextModuleLesson} nextModuleTitle={nextModule?.title} nextModuleLocked={nextModuleLocked} module={module} />
        </div>

        {/* Sidebar */}
        <div className="aa-lesson-aside">
          <LessonSidebar module={module} currentId={lesson.id} isCompleted={isCompleted} />
        </div>
      </div>
    </div>
  );
};
