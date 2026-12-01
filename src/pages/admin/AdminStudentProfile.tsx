// @ts-nocheck
import React, { useState, useEffect, useRef } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { useParams, useNavigate, Link } from '@/lib/router-compat';
import { motion } from 'framer-motion';
import {
  ArrowLeft, LogIn, CheckCircle, FileText, Award, UserPlus, Pencil,
  AlertTriangle, ChevronDown, ChevronUp, RefreshCw,
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { MockUser, Progress } from '../../lib/types';
import { getCourseModules, allCourseModules } from '../../lib/content';
import { useAdminCourseScope } from '../../hooks/useAdminCourseScope';
import { activeCourses, getCourse, COURSE_ACCENT } from '../../lib/courses';
import { courseModulePath } from '../../lib/navigation';
import { TariffBadge } from '../../components/aa/TariffBadge';
import { ProgressBar } from '../../components/aa/ProgressBar';
import { getActivityForUser, ActivityEvent, timeAgo, ActivityType } from '../../lib/activity';
import { generateProfile, QuizProfile } from '../../lib/quizProfile';
import { generateStartProfile, StartProfile } from '../../lib/startQuizProfile';
import { getQuizDefinition } from '../../lib/quiz';
import { EXERCISE_TEMPLATES } from '../../lib/exerciseData';
import { formatExerciseTitle } from '../../lib/lessonNumbering';
import { displayActivityLabel } from '../../lib/activityLabels';
import { recoverStudentExerciseResponses } from '../../lib/adminRecovery.functions';
import { StudentBriefingPanel } from '@/components/admin/StudentBriefingPanel';
import { SupervisorNotesPanel } from '@/components/admin/SupervisorNotesPanel';
import { renderMaterialResponse } from '@/lib/materialsResponse';

type TabKey = 'briefing' | 'raw' | 'notes';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('ro-RO', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Ultima prezență reală a elevului: „login" se scrie o singură dată pe zi și pe
// browser, deci nu e un semnal de încredere. Luăm maximul dintre toate urmele pe
// care le lasă un elev: activitate, lecții finalizate, exerciții și notițe.
function lastSeenLabel(iso?: string | null): string {
  if (!iso) return 'Niciodată';
  const then = new Date(iso);
  const diff = Date.now() - then.getTime();
  const d = Math.floor(diff / 86400000);
  if (d === 0) return `Astăzi la ${then.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' })}`;
  if (d === 1) return 'Ieri';
  if (d < 30) return `Acum ${d} zile`;
  return then.toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' });
}

function maxIso(...values: (string | null | undefined)[]): string | null {
  let best: string | null = null;
  for (const v of values) {
    if (!v) continue;
    const t = new Date(v).getTime();
    if (Number.isNaN(t)) continue;
    if (!best || t > new Date(best).getTime()) best = v;
  }
  return best;
}


function isVideoLesson(lesson: any): boolean {
  return lesson?.type !== 'exercise' && !!(
    lesson?.video_url?.trim?.() || lesson?.video_url_2?.trim?.()
  );
}

// ── Maturity colours ─────────────────────────────────────────────────────────
const MATURITY_COLOR: Record<QuizProfile['maturityLevel'], string> = {
  startup: '#93c5fd',
  manual: '#fca5a5',
  illusion: '#fdba74',
  systemic: 'var(--ok-soft)',
};

// ── Quiz question data (mirrors OnboardingQuiz) ───────────────────────────────
const QUIZ_QUESTIONS: { id: string; block: string; question: string }[] = [
  { id: 'q1', block: 'Contextul Afacerii', question: 'În ce domeniu activezi?' },
  { id: 'q2', block: 'Contextul Afacerii', question: 'De câți ani conduci această afacere?' },
  { id: 'q3', block: 'Contextul Afacerii', question: 'Afacerea ta are asociați sau parteneri?' },
  { id: 'q4', block: 'Scala Financiară', question: 'Cifra de afaceri lunară aproximativă?' },
  { id: 'q5', block: 'Scala Financiară', question: 'Cheltuielile lunare totale ale firmei?' },
  { id: 'q6', block: 'Scala Financiară', question: 'Știi câți bani rămân net în firmă în fiecare lună?' },
  { id: 'q7', block: 'Structura și Oamenii', question: 'Câți angajați sau colaboratori activi?' },
  { id: 'q8', block: 'Structura și Oamenii', question: 'Câți angajați vin la tine zilnic cu întrebări?' },
  { id: 'q9', block: 'Structura și Oamenii', question: 'Ai o organigramă clară cu roluri scrise?' },
  { id: 'q10', block: 'Timp și Operațional', question: 'Câte ore pe zi lucrezi ÎN afacere?' },
  { id: 'q11', block: 'Timp și Operațional', question: 'Ai reușit să pleci în vacanță în ultimele 12 luni?' },
  { id: 'q12', block: 'Timp și Operațional', question: 'Există procese scrise pe care angajații le urmează?' },
  { id: 'q13', block: 'Blocajul și Obiectivul', question: 'Cel mai mare blocaj al afacerii tale?' },
  { id: 'q14', block: 'Blocajul și Obiectivul', question: 'Ce vrei să obții din acest practicum?' },
  { id: 'q15', block: 'Blocajul și Obiectivul', question: 'Cât de urgent este să rezolvi această problemă? (1-10)' },
];

// ── Activity icon helper ──────────────────────────────────────────────────────
function ActivityIcon({ type }: { type: ActivityType }) {
  const size = 15;
  switch (type) {
    case 'login': return <LogIn size={size} style={{ color: 'var(--ok-soft)' }} />;
    case 'lesson_complete': return <CheckCircle size={size} style={{ color: 'var(--accent)' }} />;
    case 'note_saved': return <FileText size={size} style={{ color: '#93c5fd' }} />;
    case 'quiz_complete': return <Award size={size} style={{ color: 'var(--warn)' }} />;
    case 'platform_register': return <UserPlus size={size} style={{ color: 'var(--fg-3)' }} />;
    case 'exercise_complete': return <Pencil size={size} style={{ color: 'var(--warn-strong)' }} />;
    default: return <div style={{ width: size, height: size, borderRadius: '50%', background: 'var(--border)' }} />;
  }
}

// ── Readable answer renderer ──────────────────────────────────────────────────
// Friendly Romanian labels for row-keys used by dynamic exercises.
// Keyed by exercise type so the supervisor sees the question instead of "id / role / activity".
const ROW_KEY_LABELS: Record<string, Record<string, string>> = {
  'activity-audit': {
    activity: 'Activitatea',
    percentage: '% din timp',
    role: 'Rol (S=Specialist · D=Director · P=Proprietar)',
  },
  'bottleneck-map': {
    situation: 'Decizia / Situația',
    wasNecessary: 'Trebuia chiar tu? (Da/Nu)',
    reason: 'Motiv (dacă Nu)',
    time: 'Timp pierdut (min)',
  },
  'absence-test': {
    scenario: 'Scenariul (dacă lipsesc 2 zile)',
    gravity: 'Gravitate (Mare/Medie/Mică)',
    causedBy: 'Cauza (de ce se întâmplă)',
  },
};
// Keys we never want to display (internal IDs).
const HIDDEN_ROW_KEYS = new Set(['id', '_id']);

function labelForRowKey(type: string | undefined, key: string): string {
  if (type && ROW_KEY_LABELS[type] && ROW_KEY_LABELS[type][key]) return ROW_KEY_LABELS[type][key];
  return key;
}

function renderReadableAnswer(
  parsed: any,
  template: any
): { node: React.ReactNode; metric?: string; metricColor?: string } {
  const exType: string | undefined = template?.type;
  // Empty / null
  if (parsed === null || parsed === undefined) {
    return { node: <p style={{ fontSize: 12, color: 'var(--fg-3)', fontStyle: 'italic' }}>Fără răspuns</p> };
  }

  // Plain string / number
  if (typeof parsed === 'string' || typeof parsed === 'number') {
    return {
      node: <p style={{ fontSize: 13, color: 'var(--fg)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{String(parsed)}</p>,
    };
  }

  // Array of objects → dynamic-table rows
  if (Array.isArray(parsed)) {
    const rows = parsed.filter((r: any) => r && typeof r === 'object' && Object.keys(r).length > 0);
    return {
      metric: `${rows.length} ${rows.length === 1 ? 'rând' : 'rânduri'}`,
      metricColor: rows.length > 0 ? 'var(--ok)' : 'var(--fg-3)',
      node: rows.length === 0 ? (
        <p style={{ fontSize: 12, color: 'var(--fg-3)', fontStyle: 'italic' }}>Niciun rând completat</p>
      ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {rows.map((row: any, i: number) => (
            <div key={i} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '8px 10px' }}>
              <div style={{ fontSize: 10, color: 'var(--fg-3)', marginBottom: 4 }}>#{i + 1}</div>
              {Object.entries(row)
                .filter(([k]) => !HIDDEN_ROW_KEYS.has(k))
                .map(([k, v]) => (
                <div key={k} style={{ display: 'flex', gap: 8, fontSize: 12, marginBottom: 2 }}>
                  <span style={{ color: 'var(--fg-3)', minWidth: 180, flexShrink: 0 }}>{labelForRowKey(exType, k)}:</span>
                  <span style={{ color: 'var(--fg)', whiteSpace: 'pre-wrap' }}>{String(v ?? '—')}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      ),
    };
  }

  // Object
  if (typeof parsed === 'object') {
    if (Array.isArray(parsed.rows)) {
      const rows = parsed.rows.filter((r: any) => r && typeof r === 'object' && Object.values(r).some(v => String(v ?? '').trim() !== ''));
      const conclusion = typeof parsed.conclusion === 'string' ? parsed.conclusion.trim() : '';
      return {
        metric: `${rows.length} ${rows.length === 1 ? 'rând' : 'rânduri'}${conclusion ? ' • concluzie' : ''}`,
        metricColor: rows.length > 0 || conclusion ? 'var(--ok)' : 'var(--fg-3)',
        node: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {rows.map((row: any, i: number) => (
              <div key={i} style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '8px 10px' }}>
                <div style={{ fontSize: 10, color: 'var(--fg-3)', marginBottom: 4 }}>#{i + 1}</div>
                {Object.entries(row)
                  .filter(([k, v]) => !HIDDEN_ROW_KEYS.has(k) && String(v ?? '').trim() !== '')
                  .map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', gap: 8, fontSize: 12, marginBottom: 2 }}>
                    <span style={{ color: 'var(--fg-3)', minWidth: 180, flexShrink: 0 }}>{labelForRowKey(exType, k)}:</span>
                    <span style={{ color: 'var(--fg)', whiteSpace: 'pre-wrap' }}>{String(v ?? '—')}</span>
                  </div>
                ))}
              </div>
            ))}
            {conclusion && (
              <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '10px 12px' }}>
                <div style={{ fontSize: 10, color: 'var(--fg-3)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Concluzia studentului</div>
                <div style={{ fontSize: 13, color: 'var(--fg)', whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>{conclusion}</div>
              </div>
            )}
          </div>
        ),
      };
    }

    const entries = Object.entries(parsed);
    const values = entries.map(([, v]) => v);

    // Checklist: all booleans
    if (values.length > 0 && values.every(v => typeof v === 'boolean')) {
      const checked = values.filter(Boolean).length;
      const total = template?.items?.length || values.length;
      const pct = total > 0 ? Math.round((checked / total) * 100) : 0;
      return {
        metric: `${checked}/${total} bifate (${pct}%)`,
        metricColor: pct === 100 ? 'var(--ok)' : 'var(--fg-3)',
        node: (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {(template?.items || entries.map(([id]) => ({ id, label: id }))).map((it: any) => {
              const isChecked = !!(parsed as any)[it.id];
              return (
                <div key={it.id} style={{ display: 'flex', gap: 8, fontSize: 12, alignItems: 'flex-start' }}>
                  <span style={{ color: isChecked ? 'var(--ok)' : 'var(--fg-3)', flexShrink: 0, marginTop: 1 }}>
                    {isChecked ? '✓' : '○'}
                  </span>
                  <span style={{ color: isChecked ? 'var(--fg)' : 'var(--fg-3)', textDecoration: isChecked ? 'none' : 'none' }}>
                    {it.label}
                  </span>
                </div>
              );
            })}
          </div>
        ),
      };
    }

    // Numeric ratings (diagnostic-grid d1..d50)
    if (values.length > 0 && values.every(v => typeof v === 'number')) {
      const nums = values as number[];
      const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
      const distribution: Record<number, number> = {};
      nums.forEach(n => { distribution[n] = (distribution[n] || 0) + 1; });
      const max = Math.max(...nums);
      return {
        metric: `Medie: ${avg.toFixed(2)} • ${nums.length} întrebări`,
        metricColor: avg >= 4 ? 'var(--ok)' : avg >= 3 ? 'var(--accent)' : avg >= 2 ? 'var(--warn-strong)' : 'var(--error)',
        node: (
          <div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
              {[1, 2, 3, 4, 5].map(score => {
                const count = distribution[score] || 0;
                const pctOfMax = max > 0 ? (count / nums.length) * 100 : 0;
                const color = score <= 2 ? 'var(--error)' : score === 3 ? 'var(--warn-strong)' : 'var(--ok)';
                return (
                  <div key={score} style={{ flex: 1, minWidth: 60, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '6px 8px' }}>
                    <div style={{ fontSize: 10, color: 'var(--fg-3)' }}>Scor {score}</div>
                    <div style={{ fontSize: 16, fontWeight: 700, color }}>{count}</div>
                    <div style={{ height: 3, background: 'var(--border)', borderRadius: 2, marginTop: 4, overflow: 'hidden' }}>
                      <div style={{ width: `${pctOfMax}%`, height: '100%', background: color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ),
      };
    }

    // Generic object: key/value pairs (form-fields). Use template field labels when available.
    const fieldMap: Record<string, string> = {};
    (template?.fields || []).forEach((f: any) => { if (f.id && f.label) fieldMap[f.id] = f.label; });

    const filled = entries.filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '');
    return {
      metric: `${filled.length}/${entries.length} câmpuri`,
      metricColor: filled.length === entries.length ? 'var(--ok)' : 'var(--fg-3)',
      node: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {entries.map(([k, v]) => {
            const label = fieldMap[k] || k;
            const val = v === null || v === undefined || String(v).trim() === '' ? null : String(v);
            return (
              <div key={k}>
                <div style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 3 }}>{label}</div>
                {val ? (
                  <div className="mat-view" style={{ fontSize: 13, color: 'var(--fg)', lineHeight: 1.5, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 6, padding: '8px 10px' }}
                    dangerouslySetInnerHTML={{ __html: renderMaterialResponse(v, template, (template?.fields || []).find((f: any) => f.id === k)) }} />
                ) : (
                  <div style={{ fontSize: 12, color: 'var(--fg-3)', fontStyle: 'italic' }}>—</div>
                )}
              </div>
            );
          })}
        </div>
      ),
    };
  }

  return { node: <div className="mat-view" style={{ fontSize: 13, color: 'var(--fg)' }} dangerouslySetInnerHTML={{ __html: renderMaterialResponse(parsed, template) }} /> };
}

// ── Main component ────────────────────────────────────────────────────────────
export const AdminStudentProfile: React.FC = () => {
  // Programul privit în profil vine din ÎNSCRIERILE elevului, nu dintr-un comutator
  // global: un elev de la START deschis dintr-o listă filtrată pe „toate" ar fi fost
  // altfel citit prin modulele Business — cu 0% peste tot și un quiz care nu e al lui.
  const { courseId: scopeCourse } = useAdminCourseScope();
  const [enrollments, setEnrollments] = useState<{ course_id: string; tariff: string; flow_id: string | null }[]>([]);
  const [pickedCourse, setPickedCourse] = useState<string | null>(null);
  const courseId =
    pickedCourse
    || (enrollments.some(e => e.course_id === scopeCourse) ? scopeCourse : null)
    || enrollments[0]?.course_id
    || scopeCourse
    || activeCourses()[0]?.id
    || 'business';
  const courseModules = getCourseModules(courseId);
  // Exercițiile unui modul înseamnă și cele din `exercises`, și cele livrate ca lecții
  // de tip exercițiu (ex. Săptămâna 2 Business). Fără a doua sursă, răspunsurile lor
  // erau salvate în cloud dar nu apăreau nicăieri în panoul adminului.
  const moduleExercises = React.useCallback((mod: any) => {
    const list: { id: string; title: string }[] = ((mod as any).exercises || []).map((ex: any) => ({ id: ex.id, title: formatExerciseTitle(mod, ex) }));
    const seen = new Set(list.map(e => e.id));
    (mod.lessons || []).forEach((l: any) => {
      if (l.type === 'exercise' && l.exercise_id && !seen.has(l.exercise_id)) {
        seen.add(l.exercise_id);
        list.push({ id: l.exercise_id, title: formatExerciseTitle(mod, l) });
      }
    });
    return list;
  }, []);
  const courseExerciseList = React.useMemo(
    () => courseModules.flatMap((m: any) => moduleExercises(m)),
    [courseModules, moduleExercises],
  );
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();

  const [user, setUser] = useState<MockUser | null>(null);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [activity, setActivity] = useState<ActivityEvent[]>([]);
  const [quizProfile, setQuizProfile] = useState<QuizProfile | null>(null);
  const [startProfile, setStartProfile] = useState<StartProfile | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string | string[]> | null>(null);
  const [showQuizDetails, setShowQuizDetails] = useState(false);
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [notesByLesson, setNotesByLesson] = useState<Record<string, string>>({});
  const [exercisesById, setExercisesById] = useState<Record<string, any>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);
  const [lastSeen, setLastSeen] = useState<string | null>(null);

  const [recoveringDrafts, setRecoveringDrafts] = useState(false);
  const [recoveryMessage, setRecoveryMessage] = useState<string | null>(null);
  const recoverResponses = useServerFn(recoverStudentExerciseResponses);
  const [tab, setTab] = useState<TabKey>('briefing');

  const handleRecoverLocalDrafts = async () => {
    if (!userId) return;
    setRecoveringDrafts(true);
    setRecoveryMessage(null);
    try {
      const exerciseIds = courseModules.flatMap((m: any) => (m.exercises || []).map((ex: any) => ex.id));
      const responses: { exercise_id: string; response: any }[] = [];
      exerciseIds.forEach((exerciseId: string) => {
        const candidateKeys = [`aa_ex_${userId}_${exerciseId}`, `aa_ex_anon_${exerciseId}`, `aa_ex_${exerciseId}`];
        const matchingKeys: string[] = [];
        for (let i = 0; i < localStorage.length; i += 1) {
          const key = localStorage.key(i);
          if (key && key.startsWith('aa_ex_') && key.endsWith(`_${exerciseId}`)) matchingKeys.push(key);
        }
        const key = [...candidateKeys, ...matchingKeys].find((k) => localStorage.getItem(k));
        if (!key) return;
        try {
          const parsed = JSON.parse(localStorage.getItem(key) || 'null');
          if (parsed !== null) responses.push({ exercise_id: exerciseId, response: parsed });
        } catch {}
      });
      if (responses.length === 0) {
        setRecoveryMessage('Nu am găsit drafturi locale în acest browser pentru acest student. Studentul trebuie să redeschidă exercițiile sau să le completeze din nou.');
        return;
      }
      const result = await recoverResponses({ data: { studentId: userId, responses } });
      setRecoveryMessage(`Am recuperat ${result.saved} răspunsuri locale și le-am salvat în cloud.`);
      await loadAll();
    } catch (err: any) {
      setRecoveryMessage(err?.message || 'Nu am putut recupera drafturile locale.');
    } finally {
      setRecoveringDrafts(false);
    }
  };

  const loadAll = React.useCallback(async () => {
    if (!userId) return;
    setRefreshing(true);
    try {
      const [{ data: profile }, { data: progressRows }, { data: quiz }, { data: notesRows }, { data: exRows }] = await Promise.all([
        supabase.from('profiles').select('id,email,full_name,tariff,avatar_url,created_at').eq('id', userId).maybeSingle(),
        supabase.from('progress').select('user_id,lesson_id,completed_at').eq('user_id', userId),
        supabase.from('quiz_responses').select('answers,completed_at,course_id').eq('user_id', userId).eq('course_id', courseId).maybeSingle()
        .then(r => (r.error?.code === '42703'
          ? supabase.from('quiz_responses').select('answers,completed_at').eq('user_id', userId).maybeSingle()
          : r)),
        supabase.from('lesson_notes').select('lesson_id,content,updated_at').eq('user_id', userId),
        supabase.from('exercise_responses').select('exercise_id,response,updated_at').eq('user_id', userId),

      ]);
      // Înscrierile lui: decid ce programe se pot deschide în profil.
      const enrRes = await supabase.from('enrollments')
        .select('course_id,tariff,flow_id').eq('user_id', userId);
      setEnrollments((enrRes.data || []) as any);
      if (profile) {
        setUser({
          id: profile.id,
          email: profile.email,
          full_name: profile.full_name || '',
          tariff: (profile.tariff as any) || 'student',
          avatar_url: profile.avatar_url,
          created_at: profile.created_at,
          role: 'student',
        } as any);
      }
      setProgress((progressRows || []) as any);
      if (quiz?.answers) {
        const answers = quiz.answers as Record<string, string | string[]>;
        setQuizAnswers(answers);
        // Fiecare program are diagnosticul lui: START are întrebări proprii (s1…s17),
        // deci profilul Business (q1…q15) nu i se aplică.
        if (courseId === 'start') {
          setStartProfile(generateStartProfile(answers as any));
          setQuizProfile(null);
        } else {
          setQuizProfile(generateProfile(answers));
          setStartProfile(null);
        }
      } else {
        setQuizAnswers(null);
        setQuizProfile(null);
        setStartProfile(null);
      }
      const notesMap: Record<string, string> = {};
      (notesRows || []).forEach((n: any) => { notesMap[n.lesson_id] = n.content || ''; });
      setNotesByLesson(notesMap);
      const exMap: Record<string, any> = {};
      (exRows || []).forEach((e: any) => { exMap[e.exercise_id] = e.response; });
      setExercisesById(exMap);
      let acts: any[] = [];
      try {
        acts = await getActivityForUser(userId);
        setActivity(acts);
      } catch {
        setActivity([]);
      }
      // Ultima prezență = cea mai recentă urmă din oricare sursă.
      setLastSeen(maxIso(
        acts[0]?.timestamp,
        ...(progressRows || []).map((p: any) => p.completed_at),
        ...(exRows || []).map((e: any) => e.updated_at),
        ...(notesRows || []).map((n: any) => n.updated_at),
        (quiz as any)?.completed_at,
      ));
      setLastRefreshed(new Date());

    } finally {
      setRefreshing(false);
    }
  }, [userId, courseId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Mobile browsers may reload a backgrounded tab; keep the chosen tab and the
  // reading position per student for this browser session.
  const tabKey = `aa_admin_student_tab_${userId}`;
  const scrollKey = `aa_admin_student_scroll_${userId}`;
  const rootRef = useRef<HTMLDivElement | null>(null);
  const restoredRef = useRef(false);
  const [tabRestored, setTabRestored] = useState(false);
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(tabKey) as TabKey | null;
      if (saved === 'briefing' || saved === 'raw' || saved === 'notes') setTab(saved);
    } catch { /* noop */ }
    restoredRef.current = false;
    setTabRestored(true);
  }, [tabKey]);
  useEffect(() => {
    if (!tabRestored) return;
    try { sessionStorage.setItem(tabKey, tab); } catch { /* noop */ }
  }, [tab, tabKey, tabRestored]);
  useEffect(() => {
    const scroller = rootRef.current?.closest('main') as HTMLElement | null;
    if (!scroller || !user || !lastRefreshed) return;
    if (!restoredRef.current) {
      restoredRef.current = true;
      const y = Number(sessionStorage.getItem(scrollKey) || 0);
      if (y > 0) requestAnimationFrame(() => requestAnimationFrame(() => { scroller.scrollTop = y; }));
    }
    let t: ReturnType<typeof setTimeout> | null = null;
    const save = () => {
      if (t) clearTimeout(t);
      t = setTimeout(() => { try { sessionStorage.setItem(scrollKey, String(scroller.scrollTop)); } catch { /* noop */ } }, 150);
    };
    const saveNow = () => { try { sessionStorage.setItem(scrollKey, String(scroller.scrollTop)); } catch { /* noop */ } };
    scroller.addEventListener('scroll', save, { passive: true });
    document.addEventListener('visibilitychange', saveNow);
    window.addEventListener('pagehide', saveNow);
    return () => {
      if (t) clearTimeout(t);
      scroller.removeEventListener('scroll', save);
      document.removeEventListener('visibilitychange', saveNow);
      window.removeEventListener('pagehide', saveNow);
    };
  }, [user, lastRefreshed, scrollKey]);

  if (!user) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <p style={{ color: 'var(--fg-3)' }}>Utilizatorul nu a fost găsit.</p>
      </div>
    );
  }

  const allLessons = courseModules.flatMap(m => m.lessons).filter(isVideoLesson);
  const videoLessonIds = new Set(allLessons.map((l: any) => l.id));
  const totalLessons = allLessons.length;
  const completedCount = progress.filter((p: any) => videoLessonIds.has(p.lesson_id)).length;
  const overallPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const cardStyle: React.CSSProperties = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
  };

  const sectionLabel: React.CSSProperties = {
    fontFamily: 'inherit',
    fontSize: 10,
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: 'var(--fg-3)',
    marginBottom: 16,
  };

  // Activity events
  const visibleActivity = showAllActivity ? activity : activity.slice(0, 50);

  // Activ azi = orice urmă de azi, nu doar evenimentul „login" (scris o dată pe zi/browser).
  const todayStr = new Date().toDateString();
  const loggedInToday = !!lastSeen && new Date(lastSeen).toDateString() === todayStr;


  return (
    <div ref={rootRef} style={{ maxWidth: 880, margin: '0 auto', padding: '32px 24px' }}>
      {/* Back link + Refresh */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <Link
          to="/admin/users"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13,
            color: 'var(--fg-3)', textDecoration: 'none',
            transition: 'color 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--fg)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg-3)')}
        >
          <ArrowLeft size={14} /> Înapoi la utilizatori
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {lastRefreshed && (
            <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>
              Actualizat: {lastRefreshed.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          )}
          <button
            onClick={loadAll}
            disabled={refreshing}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              fontSize: 12, fontWeight: 600,
              background: 'var(--bg-card)', border: '1px solid var(--border)',
              color: 'var(--fg)', padding: '6px 12px', borderRadius: 8,
              cursor: refreshing ? 'wait' : 'pointer',
              opacity: refreshing ? 0.6 : 1,
              transition: 'all 0.15s',
            }}
          >
            <RefreshCw size={13} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
            {refreshing ? 'Se actualizează…' : 'Reîmprospătează'}
          </button>
        </div>
      </div>

      {/* ── Section 1: Header ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          ...cardStyle,
          background: 'linear-gradient(135deg, rgba(196,240,228,0.06) 0%, rgba(201,169,110,0.04) 100%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{
            width: 64, height: 64, borderRadius: '50%', flexShrink: 0,
            background: 'linear-gradient(135deg, var(--ok) 0%, #22c55e 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 700, color: '#0D0907',
          }}>
            {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 200 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--fg)', margin: 0 }}>
                {user.full_name}
              </h1>
              <TariffBadge tariff={(enrollments.find(e => e.course_id === courseId)?.tariff as any) || user.tariff} courseId={courseId} compact />
              {enrollments.length > 1 && (
                <span style={{ display: 'inline-flex', gap: 4, marginLeft: 2 }}>
                  {enrollments.map(e => {
                    const c = getCourse(e.course_id);
                    const active = e.course_id === courseId;
                    const a = c ? COURSE_ACCENT[c.accent] : { fg: 'var(--fg-3)', dim: 'var(--bg-3)' };
                    return (
                      <button key={e.course_id} onClick={() => setPickedCourse(e.course_id)} aria-pressed={active}
                        title={`Vezi profilul la ${c?.title || e.course_id}`}
                        style={{ fontSize: 10, fontWeight: 700, padding: '3px 10px', borderRadius: 99, cursor: 'pointer',
                          background: active ? a.dim : 'transparent', color: active ? a.fg : 'var(--fg-3)',
                          border: `1px solid ${active ? 'var(--border-hi)' : 'var(--border)'}` }}>
                        {c?.shortTitle || e.course_id}
                      </button>
                    );
                  })}
                </span>
              )}
              {loggedInToday && (
                <span style={{ fontSize: 10, background: 'rgba(74,222,128,0.15)', border: '1px solid rgba(74,222,128,0.3)', color: 'var(--ok)', padding: '2px 8px', borderRadius: 99, fontWeight: 600 }}>
                  Activ azi
                </span>
              )}
            </div>
            <p style={{ fontSize: 13, color: 'var(--fg-3)', marginBottom: 10 }}>{user.email}</p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 12, color: 'var(--fg-3)' }}>
              {user.country && (
                <span>
                  {user.city ? `${user.city}, ` : ''}{user.country}
                </span>
              )}
              <span>Ultima activitate: <strong style={{ color: 'var(--fg)' }}>{lastSeenLabel(lastSeen)}</strong></span>
              <span>Înregistrat: <strong style={{ color: 'var(--fg)' }}>{formatDate(user.created_at)}</strong></span>
              <span>Progres: <strong style={{ color: 'var(--accent)' }}>{overallPct}%</strong> ({completedCount}/{totalLessons} lecții)</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Tabs ── */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, borderBottom: '1px solid var(--border)' }}>
        {([
          { key: 'briefing', label: 'Briefing supervizor' },
          { key: 'raw', label: 'Date brute' },
          { key: 'notes', label: 'Note supervizor' },
        ] as { key: TabKey; label: string }[]).map(t => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '10px 14px',
                fontSize: 13, fontWeight: active ? 700 : 500,
                color: active ? 'var(--fg)' : 'var(--fg-3)',
                borderBottom: active ? '2px solid var(--accent)' : '2px solid transparent',
                marginBottom: -1,
                transition: 'color 0.15s',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'briefing' && (
        <StudentBriefingPanel studentId={userId!} studentName={user.full_name || user.email} courseId={courseId} />
      )}

      {tab === 'notes' && (
        <SupervisorNotesPanel studentId={userId!} />
      )}

      {tab === 'raw' && (<>
      {/* ── Section 2: Quiz Profile ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} style={cardStyle}>
        <div style={sectionLabel}>Profil Quiz</div>
        {startProfile ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12, fontWeight: 700, padding: '4px 14px', borderRadius: 99, background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)', color: 'var(--accent)' }}>
                {startProfile.segmentLabel}
              </span>
              <span style={{ fontSize: 12, color: 'var(--fg-3)' }}>
                Pregătire: <strong style={{ color: 'var(--fg)' }}>{startProfile.readiness}/100</strong>
              </span>
              {startProfile.urgency !== null && (
                <span style={{ fontSize: 12, color: 'var(--fg-3)' }}>
                  Urgență: <strong style={{ color: startProfile.urgency >= 8 ? 'var(--error)' : 'var(--fg)' }}>{startProfile.urgency}/10</strong>
                </span>
              )}
              <span style={{ fontSize: 12, color: 'var(--fg-3)' }}>
                {startProfile.hoursPerWeek}h/săptămână
              </span>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${startProfile.readiness}%`, background: 'var(--accent)', borderRadius: 3, transition: 'width 0.8s ease' }} />
              </div>
            </div>
            <p style={{ fontSize: 13, color: 'var(--fg-2)', lineHeight: 1.7, marginBottom: 16 }}>
              {startProfile.mentorBriefing}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 99, background: 'var(--bg-3)', border: '1px solid var(--border)', color: 'var(--fg-2)' }}>
                Validare: {startProfile.validationLabel}
              </span>
              <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 99, background: 'var(--bg-3)', border: '1px solid var(--border)', color: 'var(--fg-2)' }}>
                Risc: {startProfile.riskLabel}
              </span>
              <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 99, background: 'var(--bg-3)', border: '1px solid var(--border)', color: 'var(--fg-2)' }}>
                Deschidere la feedback: {startProfile.coachability}
              </span>
              {startProfile.belongsInBusiness && (
                <span style={{ fontSize: 11, padding: '4px 10px', borderRadius: 99, background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: 'var(--error)' }}>
                  Pare potrivit pentru AA Business
                </span>
              )}
            </div>
            {startProfile.riskFlags.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Riscuri identificate</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {startProfile.riskFlags.map(flag => (
                    <span key={flag} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, padding: '4px 10px', borderRadius: 99, background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', color: 'var(--error)' }}>
                      <AlertTriangle size={10} /> {flag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <button
              onClick={() => setShowQuizDetails(v => !v)}
              style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', color: 'var(--fg-3)', fontSize: 12 }}
            >
              {showQuizDetails ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {showQuizDetails ? 'Ascunde răspunsurile quiz' : 'Vezi toate răspunsurile quiz'}
            </button>
            {showQuizDetails && quizAnswers && (
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(() => {
                  const qs = getQuizDefinition('start')?.questions || [];
                  const blocks: Record<string, any[]> = {};
                  qs.forEach((q: any) => {
                    const b = q.block || 'Răspunsuri';
                    if (!blocks[b]) blocks[b] = [];
                    blocks[b].push(q);
                  });
                  return Object.entries(blocks).map(([block, list]) => (
                    <div key={block}>
                      <p style={{ fontSize: 10, color: 'var(--fg-3)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>{block}</p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {list.map((q: any) => {
                          const ans = quizAnswers[q.id];
                          const displayAns = Array.isArray(ans) ? ans.join(', ') : String(ans ?? '') || '—';
                          return (
                            <div key={q.id} style={{ background: 'var(--bg-3)', borderRadius: 8, padding: '10px 14px' }}>
                              <p style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 4 }}>{q.question}</p>
                              <p style={{ fontSize: 13, color: 'var(--fg)', fontWeight: 500 }}>{displayAns}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            )}
          </>
        ) : !quizProfile ? (
          <p style={{ fontSize: 13, color: 'var(--fg-3)', textAlign: 'center', padding: '16px 0' }}>
            Quiz-ul de onboarding nu a fost completat.
          </p>
        ) : (
          <>
            {/* Maturity badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <span style={{
                fontSize: 12, fontWeight: 700, padding: '4px 14px', borderRadius: 99,
                background: `${MATURITY_COLOR[quizProfile.maturityLevel]}22`,
                border: `1px solid ${MATURITY_COLOR[quizProfile.maturityLevel]}55`,
                color: MATURITY_COLOR[quizProfile.maturityLevel],
              }}>
                {quizProfile.maturityLabel}
              </span>
              <span style={{ fontSize: 12, color: 'var(--fg-3)' }}>
                Urgență: <strong style={{ color: quizProfile.urgencyScore >= 8 ? 'var(--error)' : quizProfile.urgencyScore >= 5 ? 'var(--warn-strong)' : 'var(--ok-soft)' }}>
                  {quizProfile.urgencyScore}/10
                </strong>
              </span>
            </div>

            {/* Urgency bar */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ height: 6, background: 'var(--border)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${quizProfile.urgencyScore * 10}%`,
                  background: quizProfile.urgencyScore >= 8 ? 'var(--error)' : quizProfile.urgencyScore >= 5 ? 'var(--warn-strong)' : 'var(--ok-soft)',
                  borderRadius: 3,
                  transition: 'width 0.8s ease',
                }} />
              </div>
            </div>

            {/* Profile summary */}
            <p style={{ fontSize: 13, color: 'var(--fg-2)', lineHeight: 1.7, marginBottom: 16 }}>
              {quizProfile.profileSummary}
            </p>

            {/* Risk flags */}
            {quizProfile.riskFlags.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <p style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Riscuri identificate</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {quizProfile.riskFlags.map(flag => (
                    <span key={flag} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      fontSize: 11, padding: '4px 10px', borderRadius: 99,
                      background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)',
                      color: 'var(--error)',
                    }}>
                      <AlertTriangle size={10} /> {flag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Priority modules */}
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Module prioritare</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {quizProfile.priorityModules.map(m => (
                  <span key={m} style={{
                    fontSize: 11, padding: '3px 10px', borderRadius: 99,
                    background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)',
                    color: 'var(--accent)',
                  }}>
                    {m.replace('mod-', 'Modul ')}
                  </span>
                ))}
              </div>
            </div>

            {/* Recommended path */}
            <p style={{ fontSize: 12, color: 'var(--fg-3)', marginBottom: 16 }}>
              Traseul recomandat: <strong style={{ color: 'var(--fg)' }}>{quizProfile.recommendedPath}</strong>
            </p>

            {/* Quiz details accordion */}
            <button
              onClick={() => setShowQuizDetails(v => !v)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: 'none', border: '1px solid var(--border)', borderRadius: 8,
                padding: '8px 14px', cursor: 'pointer', color: 'var(--fg-3)',
                fontSize: 12, transition: 'border-color 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-hi)')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
            >
              {showQuizDetails ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {showQuizDetails ? 'Ascunde răspunsurile quiz' : 'Vezi toate răspunsurile quiz'}
            </button>

            {showQuizDetails && quizAnswers && (
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                {(() => {
                  const blocks: Record<string, typeof QUIZ_QUESTIONS> = {};
                  QUIZ_QUESTIONS.forEach(q => {
                    if (!blocks[q.block]) blocks[q.block] = [];
                    blocks[q.block].push(q);
                  });
                  return Object.entries(blocks).map(([block, qs]) => (
                    <div key={block}>
                      <p style={{ fontSize: 10, color: 'var(--fg-3)', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
                        {block}
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {qs.map(q => {
                          const ans = quizAnswers[q.id];
                          const displayAns = Array.isArray(ans) ? ans.join(', ') : String(ans || '—');
                          return (
                            <div key={q.id} style={{ background: 'var(--bg-3)', borderRadius: 8, padding: '10px 14px' }}>
                              <p style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 4 }}>{q.question}</p>
                              <p style={{ fontSize: 13, color: 'var(--fg)', fontWeight: 500 }}>{displayAns}</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            )}
          </>
        )}
      </motion.div>

      {/* ── Section 3: Progress per module ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={cardStyle}>
        <div style={sectionLabel}>Progres per modul</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {courseModules.map(mod => {
            const done = mod.lessons.filter(l => progress.some(p => p.lesson_id === l.id)).length;
            const total = mod.lessons.length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const status = pct === 100 ? 'Finalizat' : pct > 0 ? 'În progres' : 'Neînceput';
            const statusColor = pct === 100 ? 'var(--ok)' : pct > 0 ? 'var(--accent)' : 'var(--fg-3)';
            return (
              <div key={mod.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <button
                    onClick={() => navigate(courseModulePath(courseId, mod.id))}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      fontSize: 13, color: 'var(--fg)', fontWeight: 500, padding: 0,
                      textAlign: 'left', transition: 'color 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.color = 'var(--accent)')}
                    onMouseLeave={e => (e.currentTarget.style.color = 'var(--fg)')}
                  >
                    {mod.etapa} — {mod.title}
                  </button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
                    <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>{done}/{total} lecții</span>
                    <span style={{ fontSize: 11, color: statusColor, fontWeight: 600 }}>{status}</span>
                    <span style={{ fontSize: 12, color: pct === 100 ? 'var(--ok)' : 'var(--accent)', fontWeight: 700, minWidth: 36, textAlign: 'right' }}>{pct}%</span>
                  </div>
                </div>
                <ProgressBar value={pct} height={4} />
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* ── Section 4: Activity Timeline ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} style={cardStyle}>
        <div style={sectionLabel}>Activitate ({activity.length} evenimente)</div>
        {activity.length === 0 ? (
          <p style={{ fontSize: 13, color: 'var(--fg-3)', textAlign: 'center', padding: '16px 0' }}>Nicio activitate înregistrată.</p>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {visibleActivity.map((ev, idx) => (
                <div key={ev.id} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12,
                  padding: '10px 0',
                  borderBottom: idx < visibleActivity.length - 1 ? '1px solid var(--border)' : 'none',
                }}>
                  {/* Icon + line */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: '50%',
                      background: 'var(--bg-3)', border: '1px solid var(--border)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <ActivityIcon type={ev.type} />
                    </div>
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, color: 'var(--fg)', lineHeight: 1.4, marginBottom: 3 }}>{displayActivityLabel(ev)}</p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>{timeAgo(ev.timestamp)}</span>
                      {ev.country && (
                        <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>{ev.city ? `${ev.city}, ` : ''}{ev.country}</span>
                      )}
                      {Object.entries(ev.data || {}).slice(0, 2).map(([k, v]) => v ? (
                        <span key={k} style={{
                          fontSize: 10, padding: '1px 7px', borderRadius: 99,
                          background: 'var(--bg-3)', border: '1px solid var(--border)',
                          color: 'var(--fg-3)',
                        }}>
                          {k}: {v}
                        </span>
                      ) : null)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {activity.length > 50 && !showAllActivity && (
              <button
                onClick={() => setShowAllActivity(true)}
                style={{
                  marginTop: 12, width: '100%', padding: '9px', background: 'var(--bg-3)',
                  border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer',
                  fontSize: 12, color: 'var(--fg-3)', transition: 'border-color 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-hi)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
              >
                Arată mai mult ({activity.length - 50} rămase)
              </button>
            )}
          </>
        )}
      </motion.div>

      {/* ── Section 5: Notes per lesson ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={cardStyle}>
        <div style={sectionLabel}>Notițe</div>
        {courseModules.map(mod => {
          const notesInModule = mod.lessons.map(l => ({
            lesson: l,
            note: notesByLesson[l.id] || '',
          })).filter(x => x.note.trim().length > 0);

          if (notesInModule.length === 0) return null;

          return (
            <div key={mod.id} style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
                {mod.etapa} — {mod.title}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {notesInModule.map(({ lesson: l, note }) => {
                  const expanded = expandedNotes[l.id];
                  const preview = note.length > 200 ? note.slice(0, 200) + '...' : note;
                  return (
                    <div key={l.id} style={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
                      <p style={{ fontSize: 11, color: 'var(--fg-3)', marginBottom: 6 }}>
                        {l.order_index}. {l.title}
                      </p>
                      <p style={{ fontSize: 13, color: 'var(--fg)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                        {expanded ? note : preview}
                      </p>
                      {note.length > 200 && (
                        <button
                          onClick={() => setExpandedNotes(prev => ({ ...prev, [l.id]: !prev[l.id] }))}
                          style={{ marginTop: 6, background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: 'var(--accent)', padding: 0 }}
                        >
                          {expanded ? 'Arată mai puțin' : 'Arată tot'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
        {Object.keys(notesByLesson).length === 0 && (
          <p style={{ fontSize: 13, color: 'var(--fg-3)', textAlign: 'center', padding: '16px 0' }}>Nicio notiță salvată.</p>
        )}
      </motion.div>

      {/* ── Section 6: Exercise Answers ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} style={cardStyle}>
        <div style={sectionLabel}>Răspunsuri exerciții</div>

        {(() => {
          const exerciseLessons = courseModules.flatMap(m => m.lessons.filter((l: any) => l.type === 'exercise' && l.exercise_id));
          const totalEx = courseExerciseList.length;
          const completedLessons = exerciseLessons.filter((l: any) => progress.some(p => p.lesson_id === l.id));
          const completedEx = courseExerciseList.filter(ex => exercisesById[ex.id] !== undefined).length;
          const missingResponses = completedLessons.filter((l: any) => exercisesById[l.exercise_id] === undefined);
          return (
            <div style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 12, color: 'var(--fg-3)', marginBottom: missingResponses.length ? 10 : 0 }}>
                <strong style={{ color: 'var(--accent)' }}>{completedEx}</strong> răspunsuri salvate din <strong style={{ color: 'var(--fg)' }}>{totalEx}</strong> exerciții · <strong style={{ color: 'var(--fg)' }}>{completedLessons.length}</strong> exerciții marcate finalizate · <strong style={{ color: 'var(--fg)' }}>{Object.keys(exercisesById).length}</strong> răspunsuri în total (toate programele)
              </p>
              {missingResponses.length > 0 && (
                <div style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.22)', borderRadius: 8, padding: '10px 12px' }}>
                  <p style={{ fontSize: 12, color: '#fca5a5', marginBottom: 6, fontWeight: 600 }}>Finalizate, dar fără răspuns salvat în cloud:</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {missingResponses.map((l: any) => <span key={l.id} style={{ fontSize: 12, color: 'var(--fg-2)' }}>• {l.title}</span>)}
                  </div>
                  <button
                    onClick={handleRecoverLocalDrafts}
                    disabled={recoveringDrafts}
                    style={{ marginTop: 10, padding: '8px 12px', background: 'var(--bg-3)', border: '1px solid rgba(248,113,113,0.28)', borderRadius: 8, color: 'var(--fg)', cursor: recoveringDrafts ? 'not-allowed' : 'pointer', fontSize: 12, fontWeight: 600 }}
                  >
                    {recoveringDrafts ? 'Se recuperează...' : 'Recuperează drafturi locale'}
                  </button>
                  {recoveryMessage && <p style={{ marginTop: 8, fontSize: 12, color: 'var(--fg-3)', lineHeight: 1.5 }}>{recoveryMessage}</p>}
                </div>
              )}
            </div>
          );
        })()}

        {courseModules.map(mod => {
          const exWithAnswers = moduleExercises(mod)
            .map((ex: any) => ({ ex, parsed: exercisesById[ex.id] }))
            .filter((x: any) => x.parsed !== undefined);

          if (exWithAnswers.length === 0) return null;

          return (
            <div key={mod.id} style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
                {mod.etapa} — {mod.title}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {exWithAnswers.map(({ ex, parsed }: any) => {
                  const template = EXERCISE_TEMPLATES.find(t => t.exerciseId === ex.id);
                  const typeLabel = template?.type || 'form';
                  const summary = renderReadableAnswer(parsed, template);

                  return (
                    <div key={ex.id} style={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
                        <span style={{ fontSize: 13, color: 'var(--fg)', fontWeight: 600, flex: 1 }}>{ex.title}</span>
                        <span style={{
                          fontSize: 10, padding: '2px 8px', borderRadius: 99,
                          background: 'var(--accent-dim)', border: '1px solid rgba(196,240,228,0.2)',
                          color: 'var(--accent)',
                        }}>
                          {typeLabel}
                        </span>
                        {summary.metric && (
                          <span style={{ fontSize: 11, color: summary.metricColor || 'var(--fg-3)', fontWeight: 600 }}>
                            {summary.metric}
                          </span>
                        )}
                      </div>
                      {template?.instructions && (
                        <div style={{
                          fontSize: 12, color: 'var(--fg-2)', lineHeight: 1.55,
                          background: 'var(--bg)', border: '1px solid var(--border)', borderLeft: '2px solid var(--accent)',
                          borderRadius: 6, padding: '8px 10px', marginBottom: 10, whiteSpace: 'pre-wrap',
                        }}>
                          <div style={{ fontSize: 10, color: 'var(--fg-3)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Cerința exercițiului</div>
                          {template.instructions}
                        </div>
                      )}
                      {summary.node}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Orice răspuns care nu ține de programul deschis acum (alt curs, exercițiu arhivat
            sau conținut mutat) trebuie totuși să fie vizibil: adminul vede TOT ce a completat elevul. */}
        {(() => {
          const known = new Set(courseExerciseList.map(e => e.id));
          const orphans = Object.keys(exercisesById).filter(id => !known.has(id));
          if (orphans.length === 0) return null;

          // Unde stă fiecare exercițiu în restul conținutului (ca să arătăm curs + etapă, nu doar un id).
          const location: Record<string, { courseId: string; modLabel: string; title: string }> = {};
          allCourseModules().forEach(({ courseId: cid, modules: mods }) => {
            (mods || []).forEach((m: any) => {
              moduleExercises(m).forEach((ex: any) => {
                if (!location[ex.id]) location[ex.id] = { courseId: cid, modLabel: `${m.etapa || ''} — ${m.title}`, title: ex.title };
              });
            });
          });

          const groups = new Map<string, string[]>();
          orphans.forEach(id => {
            const loc = location[id];
            const label = loc
              ? `${getCourse(loc.courseId)?.title || loc.courseId} · ${loc.modLabel}`
              : 'Exerciții arhivate sau scoase din conținut';
            if (!groups.has(label)) groups.set(label, []);
            groups.get(label)!.push(id);
          });

          return (
            <div style={{ marginTop: 8 }}>
              <p style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 10 }}>
                Alte răspunsuri ale elevului ({orphans.length})
              </p>
              {[...groups.entries()].map(([label, ids]) => (
                <div key={label} style={{ marginBottom: 16 }}>
                  <p style={{ fontSize: 11, color: 'var(--fg-3)', fontWeight: 600, marginBottom: 8 }}>{label}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {ids.map(id => {
                      const template = EXERCISE_TEMPLATES.find(t => t.exerciseId === id);
                      const summary = renderReadableAnswer(exercisesById[id], template);
                      return (
                        <div key={id} style={{ background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
                            <span style={{ fontSize: 13, color: 'var(--fg)', fontWeight: 600, flex: 1 }}>{location[id]?.title || template?.title || id}</span>
                            {summary.metric && (
                              <span style={{ fontSize: 11, color: summary.metricColor || 'var(--fg-3)', fontWeight: 600 }}>{summary.metric}</span>
                            )}
                          </div>
                          {summary.node}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          );
        })()}


        {Object.keys(exercisesById).length === 0 && (
          <p style={{ fontSize: 13, color: 'var(--fg-3)', textAlign: 'center', padding: '16px 0' }}>Niciun exercițiu completat.</p>
        )}
      </motion.div>
      </>)}
    </div>
  );
};
