// @ts-nocheck
import { useState, useEffect, useCallback } from 'react';
import { Progress } from '../lib/types';
import { supabase, isMockMode } from '../lib/supabase';
import { useAuthContext } from '../context/AuthContext';
import { useCourse } from '../context/CourseContext';
import { getCourseModules } from '../lib/content';
import { getVisibleLessons } from '../lib/lessonVisibility';
import { enrollmentForCourse } from '../lib/enrollments';
import { getModuleAccessState, getModuleRequirementStatus } from '../lib/moduleProgression';

const STORAGE_PROGRESS_KEY = 'aa_progress';

function hasVideo(lesson: any): boolean {
  return lesson?.type !== 'exercise' && !!(
    (typeof lesson?.video_url === 'string' && lesson.video_url.trim()) ||
    (typeof lesson?.video_url_2 === 'string' && lesson.video_url_2.trim())
  );
}

function isTrackableLesson(lesson: any): boolean {
  // Count only real video lessons + interactive exercise pages that exist in
  // the timeline. Empty placeholder lessons and legacy standalone exercises do
  // not affect student progress, otherwise modules can never reach 100%.
  return lesson?.type === 'exercise' || hasVideo(lesson);
}

function getMockProgress(userId: string): Progress[] {
  try {
    const stored = localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!stored) return [];
    const all: Progress[] = JSON.parse(stored);
    return all.filter((p) => p.user_id === userId);
  } catch {
    return [];
  }
}

function saveMockProgress(progress: Progress[]) {
  try {
    const stored = localStorage.getItem(STORAGE_PROGRESS_KEY);
    const all: Progress[] = stored ? JSON.parse(stored) : [];
    if (progress.length === 0) return;
    const userId = progress[0].user_id;
    const others = all.filter((p) => p.user_id !== userId);
    localStorage.setItem(
      STORAGE_PROGRESS_KEY,
      JSON.stringify([...others, ...progress])
    );
  } catch {}
}

/**
 * Progresul elevului, întotdeauna raportat la UN curs.
 *
 * Rândurile din `progress` sunt globale (id-urile de lecție sunt unice între cursuri),
 * dar procentele NU au voie să fie: un elev cu Business terminat și Start abia început
 * ar apărea la 50% și ar intra fals în coada de atenție. De aceea fiecare calcul
 * pornește de la modulele cursului curent.
 *
 * @param explicitCourseId cursul de raportat; implicit cel din ruta curentă.
 */
export function useProgress(explicitCourseId?: string) {
  const { user } = useAuthContext();
  const { courseId: contextCourseId, flow, modules: contextModules } = useCourse();
  const courseId = explicitCourseId || contextCourseId;
  const modules = courseId === contextCourseId ? contextModules : getCourseModules(courseId);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [exerciseDone, setExerciseDone] = useState<string[]>([]);
  const [exerciseResponses, setExerciseResponses] = useState<Record<string, unknown>>({});
  const [exerciseResponseCreatedAt, setExerciseResponseCreatedAt] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const fetchProgress = useCallback(async () => {
    if (!user) {
      setProgress([]);
      setExerciseDone([]);
      setExerciseResponses({});
      setExerciseResponseCreatedAt({});
      setLoading(false);
      return;
    }

    if (isMockMode) {
      setProgress(getMockProgress(user.id));
      const responses: Record<string, unknown> = {};
      modules.flatMap(module => getVisibleLessons(module)).forEach(lesson => {
        if (lesson.type !== 'exercise') return;
        const exerciseId = lesson.exercise_id || lesson.id;
        try {
          const raw = localStorage.getItem(`aa_ex_${user.id}_${exerciseId}`);
          if (raw) responses[exerciseId] = JSON.parse(raw);
        } catch { /* păstrăm răspunsul ca absent dacă JSON-ul local e corupt */ }
      });
      setExerciseResponses(responses);
      setExerciseResponseCreatedAt({});
      setLoading(false);
      return;
    }

    const [progressRes, exRes, responseRes] = await Promise.all([
      supabase!.from('progress').select('*').eq('user_id', user.id),
      supabase!.from('exercise_completions').select('exercise_id').eq('user_id', user.id),
      supabase!.from('exercise_responses').select('exercise_id,response,created_at').eq('user_id', user.id),
    ]);

    // La eroare NU golim starea. `data` e null când interogarea eșuează, iar
    // `|| []` ștergea vizual toate bifele elevului la o simplă pierdere de rețea —
    // arăta ca și cum și-ar fi pierdut tot progresul.
    if (!progressRes.error && progressRes.data) setProgress(progressRes.data);
    else if (progressRes.error) console.warn('[Progress] citire eșuată; păstrez starea', progressRes.error);

    if (!exRes.error && exRes.data) setExerciseDone(exRes.data.map((r: any) => r.exercise_id));
    else if (exRes.error) console.warn('[Progress] exerciții: citire eșuată; păstrez starea', exRes.error);

    if (!responseRes.error && responseRes.data) {
      setExerciseResponses(Object.fromEntries(responseRes.data.map((row: any) => [row.exercise_id, row.response])));
      setExerciseResponseCreatedAt(Object.fromEntries(responseRes.data.map((row: any) => [row.exercise_id, row.created_at])));
    } else if (responseRes.error) console.warn('[Progress] răspunsuri: citire eșuată; păstrez starea', responseRes.error);

    setLoading(false);
  }, [user, modules]);

  useEffect(() => {
    fetchProgress();
  }, [fetchProgress]);

  // Re-poll exercise completions when user marks/unmarks
  useEffect(() => {
    const handler = () => fetchProgress();
    window.addEventListener('aa_ex_completion_changed', handler);
    return () => window.removeEventListener('aa_ex_completion_changed', handler);
  }, [fetchProgress]);

  // Autosave-ul exercițiilor actualizează și poarta de progresie, fără reîncărcare.
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ exerciseId?: string; response?: unknown; ok?: boolean }>).detail;
      if (!detail?.ok || !detail.exerciseId) return;
      setExerciseResponses(previous => ({ ...previous, [detail.exerciseId as string]: detail.response }));
    };
    window.addEventListener('aa_ex_response_changed', handler);
    return () => window.removeEventListener('aa_ex_response_changed', handler);
  }, []);

  const markComplete = useCallback(
    async (lessonId: string) => {
      if (!user) throw new Error('Trebuie să fii autentificat pentru a finaliza lecția.');

      const already = progress.find(
        (p) => p.lesson_id === lessonId && p.user_id === user.id
      );
      if (already) return;

      const newEntry: Progress = {
        user_id: user.id,
        lesson_id: lessonId,
        completed_at: new Date().toISOString(),
      };

      if (isMockMode) {
        const updated = [...progress, newEntry];
        setProgress(updated);
        saveMockProgress(updated);
        return;
      }

      // Persist FIRST — confirm cloud save before updating UI state.
      // Verify session is hydrated so the bearer token is attached.
      const { data: sessionData } = await supabase!.auth.getSession();
      if (!sessionData.session) {
        throw new Error('Sesiunea nu este activă. Reîmprospătează pagina și încearcă din nou.');
      }

      const { error } = await supabase!
        .from('progress')
        .insert(newEntry)
        .select()
        .single();

      // Ignore unique-violation (already saved from another tab)
      if (error && error.code !== '23505') {
        throw new Error(error.message || 'Nu am putut salva finalizarea. Încearcă din nou.');
      }

      setProgress((prev) =>
        prev.some((p) => p.lesson_id === lessonId && p.user_id === user.id)
          ? prev
          : [...prev, newEntry]
      );
    },
    [user, progress]
  );

  const unmarkComplete = useCallback(
    async (lessonId: string) => {
      if (!user) return;
      if (isMockMode) {
        const updated = progress.filter((p) => p.lesson_id !== lessonId);
        setProgress(updated);
        saveMockProgress(updated.length ? updated : [{ user_id: user.id, lesson_id: '__none__', completed_at: new Date().toISOString() }]);
        return;
      }
      await supabase!.from('progress').delete().eq('user_id', user.id).eq('lesson_id', lessonId);
      setProgress((prev) => prev.filter((p) => p.lesson_id !== lessonId));
    },
    [user, progress]
  );

  // Exercise completions are their own durable record: the tick survives even
  // if the student later edits the answer text.
  const markExerciseComplete = useCallback(
    async (exerciseId: string) => {
      if (!user || !exerciseId || isMockMode) return;
      if (exerciseDone.includes(exerciseId)) return;
      setExerciseDone((prev) => [...prev, exerciseId]);
      const { error } = await supabase!
        .from('exercise_completions')
        .insert({ user_id: user.id, exercise_id: exerciseId });
      if (error && error.code !== '23505') {
        setExerciseDone((prev) => prev.filter((e) => e !== exerciseId));
      }
    },
    [user, exerciseDone]
  );

  const unmarkExerciseComplete = useCallback(
    async (exerciseId: string) => {
      if (!user || !exerciseId || isMockMode) return;
      setExerciseDone((prev) => prev.filter((e) => e !== exerciseId));
      await supabase!
        .from('exercise_completions')
        .delete()
        .eq('user_id', user.id)
        .eq('exercise_id', exerciseId);
    },
    [user]
  );

  const isCompleted = useCallback(
    (lessonId: string) => progress.some((p) => p.lesson_id === lessonId),
    [progress]
  );

  const isExerciseDone = useCallback(
    (exerciseId: string) => exerciseDone.includes(exerciseId),
    [exerciseDone]
  );

  // Progress is based only on visible, completable timeline items:
  // video lessons that actually have a video URL + exercise lesson pages.
  const getModuleProgress = useCallback(
    (moduleId: string) => {
      const mod = modules.find((m) => m.id === moduleId);
      if (!mod) return 0;
      // Doar lecțiile vizibile (video publicat + exercițiul lui) contează la
      // progres — altfel exercițiile ascunse țineau modulul sub 100%.
      const trackableLessons = getVisibleLessons(mod).filter(isTrackableLesson);
      const total = trackableLessons.length;
      if (total === 0) return 0;
      const lessonsDone = trackableLessons.filter((l) => isCompleted(l.id)).length;
      return Math.round((lessonsDone / total) * 100);
    },
    [isCompleted, modules]
  );

  const isModuleFullyDone = useCallback(
    (moduleId: string) => {
      const mod = modules.find((m) => m.id === moduleId);
      if (!mod) return false;
      const trackableLessons = getVisibleLessons(mod).filter(isTrackableLesson);
      return trackableLessons.length > 0 && trackableLessons.every((l) => isCompleted(l.id));
    },
    [isCompleted, modules]
  );

  /** Procentul într-un curs oarecare — folosit de ecranul de selecție a cursului. */
  const getOverallProgressFor = useCallback(
    (targetCourseId: string) => {
      const trackableLessons = getCourseModules(targetCourseId)
        .flatMap((m) => getVisibleLessons(m))
        .filter(isTrackableLesson);
      const total = trackableLessons.length;
      // Un curs fără nimic de parcurs e 0%, nu 100%. Fără garda asta, START (lecții
      // nefilmate) apărea „complet" pe ecranul de selecție.
      if (total === 0) return 0;
      const lessonsDone = trackableLessons.filter((l) => isCompleted(l.id)).length;
      return Math.round((lessonsDone / total) * 100);
    },
    [isCompleted]
  );

  const getOverallProgress = useCallback(
    () => (courseId ? getOverallProgressFor(courseId) : 0),
    [courseId, getOverallProgressFor]
  );


  /**
   * Accesul combină calendarul fluxului cu regula de progresie. Modulele accesate
   * efectiv înainte de activare rămân disponibile pentru înscrierile existente;
   * pentru celelalte, fiecare modul nou cere lecțiile și exercițiile anterioare complete.
   */
  const getModuleAccess = useCallback(
    (moduleIndex: number) => getModuleAccessState({
      moduleIndex,
      modules,
      flow,
      enrollment: enrollmentForCourse(user?.enrollments, courseId),
      isAdmin: user?.role === 'admin',
      loading,
      progressIds: new Set(progress.map(entry => entry.lesson_id)),
      progressEntries: progress,
      exerciseResponses,
      exerciseResponseCreatedAt,
    }),
    [modules, flow, user, courseId, loading, progress, exerciseResponses, exerciseResponseCreatedAt]
  );

  const getModuleRequirements = useCallback(
    (moduleId: string) => {
      const module = modules.find(item => item.id === moduleId);
      if (!module) return null;
      return getModuleRequirementStatus(
        module,
        new Set(progress.map(entry => entry.lesson_id)),
        exerciseResponses,
      );
    },
    [modules, progress, exerciseResponses]
  );

  const isModuleLocked = useCallback(
    (moduleIndex: number): boolean => getModuleAccess(moduleIndex).locked,
    [getModuleAccess]
  );

  /**
   * Modulul-poartă nelivrat încă.
   *
   * Metodologia START e explicită: „orice modul ulterior presupune că ai trecut prin
   * validare. Dacă sari peste asta, construiești pe nisip." Un modul marcat `isGate`
   * condiționează tot ce vine după el, până când livrabilul lui e bifat.
   *
   * Nu blochează navigarea — avertizează. Un elev plătitor care e la jumătatea
   * conversațiilor de validare are dreptul să se uite înainte; important e să știe,
   * și să știe și mentorul, că lucrează în afara ordinii.
   */
  const getPendingGate = useCallback(
    (moduleIndex: number) => {
      for (let i = 0; i < moduleIndex && i < modules.length; i++) {
        const gate: any = modules[i];
        if (!gate?.isGate) continue;
        const deliverables = (gate.lessons || []).filter((l: any) => l.type === 'exercise');
        const delivered = deliverables.length > 0 && deliverables.every((l: any) => isCompleted(l.id));
        if (!delivered) return gate;
      }
      return null;
    },
    [modules, isCompleted]
  );

  // Numărătoarea folosește ACEEAȘI definiție ca procentele: elemente trackabile
  // (lecție cu video sau pagină de exercițiu). Înainte contorul număra doar lecțiile
  // video, iar procentul se calcula peste tot ce e trackabil — deci același dashboard
  // arăta „3/24" lângă „6%", două numitoare diferite pentru aceeași realitate.
  const getCompletedLessonsCount = useCallback(() => {
    const ids = new Set(modules.flatMap((m) => getVisibleLessons(m)).filter(isTrackableLesson).map((l) => l.id));
    return progress.filter((p) => ids.has(p.lesson_id)).length;
  }, [progress, modules]);
  const getTotalLessonsCount = useCallback(
    () => modules.flatMap((m) => getVisibleLessons(m)).filter(isTrackableLesson).length,
    [modules]
  );

  return {
    progress,
    loading,
    markComplete,
    unmarkComplete,
    markExerciseComplete,
    unmarkExerciseComplete,
    isCompleted,
    isExerciseDone,
    isModuleFullyDone,
    getModuleProgress,
    getOverallProgress,
    getOverallProgressFor,
    getPendingGate,
    getModuleAccess,
    getModuleRequirements,
    isModuleLocked,
    getCompletedLessonsCount,
    getTotalLessonsCount,
    refetch: fetchProgress,
  };
}
