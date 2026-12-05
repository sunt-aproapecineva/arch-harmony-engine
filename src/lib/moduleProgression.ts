import { isModuleUnlocked, type Flow } from './flows';
import { getVisibleLessons } from './lessonVisibility';
import { isExerciseResponseComplete } from './exerciseCompletion';

/** Momentul activării; înscrierile anterioare păstrează modulele deschise atunci. */
export const PROGRESSION_ACTIVATED_AT = new Date('2026-12-05T16:21:00.000Z');
export const OPTIONAL_EXERCISE_IDS = new Set(['e-0-5', 'e-1-s2-3']);

export function isOptionalExercise(exerciseId: string | null | undefined): boolean {
  return !!exerciseId && OPTIONAL_EXERCISE_IDS.has(exerciseId);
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
  complete: boolean;
}

export interface ModuleAccessState {
  locked: boolean;
  reason: 'schedule' | 'progress' | 'loading' | null;
  message: string;
  requirements: ModuleRequirementStatus[];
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
): ModuleRequirementStatus {
  const visible = getVisibleLessons(module);
  const lessons = visible.filter(hasVideo);
  const exercises = visible.filter(lesson => lesson?.type === 'exercise');
  const requiredExercises = exercises.filter(lesson => !isOptionalExercise(lesson.exercise_id || lesson.id));
  const missingLessonTitles = lessons.filter(lesson => !progressIds.has(lesson.id)).map(lesson => lesson.title);
  const missingExerciseTitles = requiredExercises
    .filter(lesson => !isExerciseResponseComplete(lesson.exercise_id || lesson.id, exerciseResponses[lesson.exercise_id || lesson.id]))
    .map(lesson => lesson.title);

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
    complete: missingLessonTitles.length === 0 && missingExerciseTitles.length === 0,
  };
}

/**
 * Numărul de module deja deschise la activare. Pentru înscrierile noi doar primul
 * modul este exceptat de la regula de progresie; calendarul fluxului rămâne activ.
 */
export function getProgressionBaseline(
  modules: any[],
  flow: Flow | null | undefined,
  enrollment?: { granted_at?: string } | null,
): number {
  const grantedAt = enrollment?.granted_at ? Date.parse(enrollment.granted_at) : Number.NaN;
  const isNewEnrollment = Number.isFinite(grantedAt) && grantedAt >= PROGRESSION_ACTIVATED_AT.getTime();
  if (isNewEnrollment) return Math.min(1, modules.length);

  let count = 0;
  while (count < modules.length && isModuleUnlocked(modules[count], flow, PROGRESSION_ACTIVATED_AT)) count += 1;
  return count;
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
  exerciseResponses = {},
  now = new Date(),
}: {
  moduleIndex: number;
  modules: any[];
  flow?: Flow | null;
  enrollment?: { granted_at?: string } | null;
  isAdmin?: boolean;
  loading?: boolean;
  progressIds?: Set<string>;
  exerciseResponses?: Record<string, unknown>;
  now?: Date;
}): ModuleAccessState {
  const module = modules[moduleIndex];
  if (!module) return { locked: true, reason: 'schedule', message: 'Modulul este indisponibil.', requirements: [] };
  if (!isModuleUnlocked(module, flow, now)) {
    return { locked: true, reason: 'schedule', message: 'Modulul se deschide conform calendarului fluxului.', requirements: [] };
  }

  const baseline = getProgressionBaseline(modules, flow, enrollment);
  if (isAdmin || moduleIndex < baseline) return { locked: false, reason: null, message: '', requirements: [] };
  if (loading) {
    return { locked: true, reason: 'loading', message: 'Se verifică progresul…', requirements: [] };
  }

  const requirements = modules.slice(0, moduleIndex).map(previous =>
    getModuleRequirementStatus(previous, progressIds, exerciseResponses));
  const complete = requirements.every(requirement => requirement.complete);
  return {
    locked: !complete,
    reason: complete ? null : 'progress',
    message: complete ? '' : progressMessage(requirements),
    requirements,
  };
}
