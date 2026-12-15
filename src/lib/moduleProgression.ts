import { isModuleUnlocked, type Flow } from './flows';
import { getVisibleLessons } from './lessonVisibility';
import { isExerciseResponseComplete } from './exerciseCompletion';
import { formatLessonNumber } from './lessonNumbering';

/** Momentul activării; înscrierile anterioare păstrează modulele deschise atunci. */
export const PROGRESSION_ACTIVATED_AT = new Date('2026-12-05T16:21:00.000Z');
// Suspendată temporar la 15 decembrie 2026, până la clarificarea regulii cu Diana.
// Calendarul, publicarea lecțiilor și celelalte restricții de acces rămân active.
export const PROGRESSION_REQUIREMENTS_ENABLED = false;
// Din 15 decembrie 2026 (Diana): cât timp blocarea e suspendată, modulele rămân
// deschise, dar elevul vede ce lecții și exerciții îi lipsesc din modulele anterioare.
export const PROGRESSION_WARNINGS_ENABLED = true;
export const OPTIONAL_EXERCISE_IDS = new Set(['e-0-5', 'e-1-s2-3']);

export function isOptionalExercise(exerciseId: string | null | undefined): boolean {
  return !!exerciseId && OPTIONAL_EXERCISE_IDS.has(exerciseId);
}

export interface MissingRequirement {
  moduleId: string;
  lessonId: string;
  kind: 'lesson' | 'exercise';
  label: string;
}

export interface ModuleProgressWarning {
  message: string;
  items: MissingRequirement[];
}

export interface ModuleRequirementStatus {
  moduleId: string;
  moduleTitle: string;
  moduleEtapa: string;
  lessonsTotal: number;
  lessonsDone: number;
  exercisesTotal: number;
  exercisesDone: number;
  optionalExercises: number;
  missingLessonTitles: string[];
  missingExerciseTitles: string[];
  missingItems: MissingRequirement[];
  complete: boolean;
}

export interface ModuleAccessState {
  locked: boolean;
  reason: 'schedule' | 'progress' | 'loading' | null;
  message: string;
  requirements: ModuleRequirementStatus[];
  /** Avertizare fără blocare: modulul e deschis, dar există restanțe anterioare. */
  warning: ModuleProgressWarning | null;
}

function hasVideo(lesson: any): boolean {
  return lesson?.type !== 'exercise' && !!(
    (typeof lesson?.video_url === 'string' && lesson.video_url.trim()) ||
    (typeof lesson?.video_url_2 === 'string' && lesson.video_url_2.trim())
  );
}

export function getModuleRequirementStatus(
  module: any,
  progressIds: Set<string>,
  exerciseResponses: Record<string, unknown>,
  { requireExerciseMarked = false }: { requireExerciseMarked?: boolean } = {},
): ModuleRequirementStatus {
  const visible = getVisibleLessons(module);
  const lessons = visible.filter(hasVideo);
  const exercises = visible.filter(lesson => lesson?.type === 'exercise');
  const requiredExercises = exercises.filter(lesson => !isOptionalExercise(lesson.exercise_id || lesson.id));
  const missingLessons = lessons.filter(lesson => !progressIds.has(lesson.id));
  // În modul de avertizare, exercițiul trebuie și marcat ca finalizat, nu doar completat.
  const missingExercises = requiredExercises.filter(lesson =>
    !isExerciseResponseComplete(lesson.exercise_id || lesson.id, exerciseResponses[lesson.exercise_id || lesson.id]) ||
    (requireExerciseMarked && !progressIds.has(lesson.id)));
  const missingLessonTitles = missingLessons.map(lesson => lesson.title);
  const missingExerciseTitles = missingExercises.map(lesson => lesson.title);
  const missing = new Set([...missingLessons, ...missingExercises]);
  // Ordinea din modul, cu aceeași numerotare X.Y ca în restul platformei.
  const missingItems: MissingRequirement[] = visible.filter(lesson => missing.has(lesson)).map(lesson => {
    const isExercise = lesson?.type === 'exercise';
    const title = String(lesson.title || '').replace(/^(?:Exerciți(?:ul|u)|Lecția)\s+\d+(?:\.\d+)?\s*[·:–-]\s*/i, '');
    return {
      moduleId: module?.id || '',
      lessonId: lesson.id,
      kind: isExercise ? 'exercise' : 'lesson',
      label: `${isExercise ? 'Exercițiul' : 'Lecția'} ${formatLessonNumber(module, lesson)} · ${title}`,
    };
  });

  return {
    moduleId: module?.id || '',
    moduleTitle: module?.title || '',
    moduleEtapa: module?.etapa || module?.title || '',
    lessonsTotal: lessons.length,
    lessonsDone: lessons.length - missingLessonTitles.length,
    exercisesTotal: requiredExercises.length,
    exercisesDone: requiredExercises.length - missingExerciseTitles.length,
    optionalExercises: exercises.length - requiredExercises.length,
    missingLessonTitles,
    missingExerciseTitles,
    missingItems,
    complete: missingLessonTitles.length === 0 && missingExerciseTitles.length === 0,
  };
}

export interface ProgressionEntry {
  lesson_id: string;
  completed_at?: string | null;
}

function happenedBeforeActivation(timestamp?: string | null): boolean {
  const parsed = timestamp ? Date.parse(timestamp) : Number.NaN;
  return Number.isFinite(parsed) && parsed <= PROGRESSION_ACTIVATED_AT.getTime();
}

/**
 * Numărul de module accesate efectiv până la activare. Limita manuală a fluxului
 * nu dovedește că elevul a ajuns acolo: folosim lecțiile finalizate și răspunsurile
 * create înainte de activare. Pentru înscrierile noi doar primul modul este exceptat.
 */
export function getProgressionBaseline(
  modules: any[],
  enrollment?: { granted_at?: string } | null,
  progressEntries: ProgressionEntry[] = [],
  exerciseResponseCreatedAt: Record<string, string> = {},
): number {
  const grantedAt = enrollment?.granted_at ? Date.parse(enrollment.granted_at) : Number.NaN;
  const isNewEnrollment = Number.isFinite(grantedAt) && grantedAt >= PROGRESSION_ACTIVATED_AT.getTime();
  if (isNewEnrollment) return Math.min(1, modules.length);
  if (!modules.length) return 0;

  let highestAccessedIndex = 0;
  modules.forEach((module, index) => {
    const lessons = getVisibleLessons(module);
    const lessonIds = new Set(lessons.map(lesson => lesson.id));
    const exerciseIds = new Set(
      lessons
        .filter(lesson => lesson?.type === 'exercise')
        .map(lesson => lesson.exercise_id || lesson.id),
    );
    const accessedLesson = progressEntries.some(entry =>
      lessonIds.has(entry.lesson_id) && happenedBeforeActivation(entry.completed_at));
    const accessedExercise = Object.entries(exerciseResponseCreatedAt).some(([exerciseId, createdAt]) =>
      exerciseIds.has(exerciseId) && happenedBeforeActivation(createdAt));
    if (accessedLesson || accessedExercise) highestAccessedIndex = index;
  });

  return Math.min(highestAccessedIndex + 1, modules.length);
}

function progressMessage(requirements: ModuleRequirementStatus[]): string {
  const pending = requirements.find(requirement => !requirement.complete);
  if (!pending) return '';
  const lessons = pending.missingLessonTitles.length;
  const exercises = pending.missingExerciseTitles.length;
  const parts: string[] = [];
  if (lessons) parts.push(`${lessons} ${lessons === 1 ? 'lecție' : 'lecții'}`);
  if (exercises) parts.push(`${exercises} ${exercises === 1 ? 'exercițiu obligatoriu' : 'exerciții obligatorii'}`);
  return `${pending.moduleEtapa}: mai ai ${parts.join(' și ')}.`;
}

export function getModuleAccessState({
  moduleIndex,
  modules,
  flow,
  enrollment,
  isAdmin = false,
  loading = false,
  progressIds = new Set<string>(),
  progressEntries = [],
  exerciseResponses = {},
  exerciseResponseCreatedAt = {},
  progressionEnabled = PROGRESSION_REQUIREMENTS_ENABLED,
  warningsEnabled = PROGRESSION_WARNINGS_ENABLED,
  now = new Date(),
}: {
  moduleIndex: number;
  modules: any[];
  flow?: Flow | null;
  enrollment?: { granted_at?: string } | null;
  isAdmin?: boolean;
  loading?: boolean;
  progressIds?: Set<string>;
  progressEntries?: ProgressionEntry[];
  exerciseResponses?: Record<string, unknown>;
  exerciseResponseCreatedAt?: Record<string, string>;
  progressionEnabled?: boolean;
  warningsEnabled?: boolean;
  now?: Date;
}): ModuleAccessState {
  const module = modules[moduleIndex];
  const open: ModuleAccessState = { locked: false, reason: null, message: '', requirements: [], warning: null };
  if (!module) return { locked: true, reason: 'schedule', message: 'Modulul este indisponibil.', requirements: [], warning: null };
  if (!isModuleUnlocked(module, flow, now)) {
    return { locked: true, reason: 'schedule', message: 'Modulul se deschide conform calendarului fluxului.', requirements: [], warning: null };
  }

  if (!progressionEnabled && !warningsEnabled) return open;

  const baseline = getProgressionBaseline(modules, enrollment, progressEntries, exerciseResponseCreatedAt);
  if (isAdmin || moduleIndex < baseline) return open;
  if (loading) {
    return progressionEnabled
      ? { locked: true, reason: 'loading', message: 'Se verifică progresul…', requirements: [], warning: null }
      : open;
  }

  const requirements = modules.slice(0, moduleIndex).map(previous =>
    getModuleRequirementStatus(previous, progressIds, exerciseResponses, { requireExerciseMarked: !progressionEnabled }));
  const complete = requirements.every(requirement => requirement.complete);
  if (!progressionEnabled) {
    return {
      ...open,
      requirements,
      warning: complete ? null : {
        message: progressMessage(requirements),
        items: requirements.flatMap(requirement => requirement.missingItems),
      },
    };
  }
  return {
    locked: !complete,
    reason: complete ? null : 'progress',
    message: complete ? '' : progressMessage(requirements),
    requirements,
    warning: null,
  };
}
