import { describe, expect, test } from 'bun:test';
import { getModuleAccessState, getModuleRequirementStatus, isOptionalExercise, PROGRESSION_ACTIVATED_AT } from './moduleProgression';
import { isExerciseResponseComplete } from './exerciseCompletion';
import { getExerciseTemplate } from './exerciseData';

const flow = { starts_on: '2026-11-02', open_modules: null };
const moduleZero = {
  id: 'mod-0', title: 'Start', etapa: 'Etapa 0', order_index: 0, unlockWeek: 0,
  lessons: [
    { id: 'video-0', title: 'Video 0', video_url: 'https://youtu.be/video0', is_published: true },
    { id: 'exercise-0', title: 'Temă 0', type: 'exercise', exercise_id: 'st-e-0-2', is_published: true },
    { id: 'exercise-optional', title: 'Parteneriat', type: 'exercise', exercise_id: 'e-0-5', is_published: true },
  ],
};
const moduleOne = { id: 'mod-1', title: 'Următorul', etapa: 'Etapa 1', order_index: 1, unlockWeek: 1, lessons: [] };
const modules = [moduleZero, moduleOne];
const completeResponse = { idea: 'Ideea mea', client: 'Clientul meu' };

const templateResponse = Object.fromEntries(
  (getExerciseTemplate('st-e-0-2')?.fields || [])
    .filter(field => field.type !== 'info')
    .map(field => [field.id, field.type === 'dynamic-table'
      ? JSON.stringify([Object.fromEntries((field.columns || []).map(column => [column, 'Complet']))])
      : field.type === 'checkboxes' ? JSON.stringify(['Da']) : 'Complet']),
);

const baseArgs = {
  modules,
  flow,
  enrollment: { granted_at: '2026-12-06T09:00:00.000Z' },
  now: new Date('2026-12-10T09:00:00.000Z'),
  progressIds: new Set(),
  exerciseResponses: {},
};

describe('module progression with grandfathering', () => {
  test('an existing student keeps every module already open at activation', () => {
    const access = getModuleAccessState({
      ...baseArgs,
      moduleIndex: 1,
      enrollment: { granted_at: '2026-11-01T09:00:00.000Z' },
    });
    expect(access.locked).toBe(false);
  });

  test('a new student cannot open module 1 before finishing module 0', () => {
    const access = getModuleAccessState({ ...baseArgs, moduleIndex: 1 });
    expect(access.locked).toBe(true);
    expect(access.reason).toBe('progress');
    expect(access.requirements[0]?.missingLessonTitles).toEqual(['Video 0']);
    expect(access.requirements[0]?.missingExerciseTitles).toEqual(['Temă 0']);
  });

  test('module 1 opens after the video and all required fields are complete', () => {
    const access = getModuleAccessState({
      ...baseArgs,
      moduleIndex: 1,
      progressIds: new Set(['video-0']),
      exerciseResponses: { 'st-e-0-2': templateResponse },
    });
    expect(access.locked).toBe(false);
  });

  test('the two agreed optional exercises never block progression', () => {
    expect(isOptionalExercise('e-0-5')).toBe(true);
    expect(isOptionalExercise('e-1-s2-3')).toBe(true);
    const status = getModuleRequirementStatus(moduleZero, new Set(['video-0']), { 'st-e-0-2': templateResponse });
    expect(status.optionalExercises).toBe(1);
    expect(status.complete).toBe(true);
  });

  test('admins bypass only the progress rule, not a future scheduled release', () => {
    const progressAccess = getModuleAccessState({ ...baseArgs, moduleIndex: 1, isAdmin: true });
    expect(progressAccess.locked).toBe(false);
    const futureAccess = getModuleAccessState({
      ...baseArgs,
      moduleIndex: 1,
      isAdmin: true,
      now: new Date('2026-11-03T09:00:00.000Z'),
    });
    expect(futureAccess.reason).toBe('schedule');
    expect(futureAccess.locked).toBe(true);
  });

  test('activation timestamp separates old and new enrollments', () => {
    expect(PROGRESSION_ACTIVATED_AT.toISOString()).toBe('2026-12-05T16:21:00.000Z');
  });
});

describe('exercise field completion', () => {
  test('a partially answered required exercise is incomplete', () => {
    const [firstKey] = Object.keys(templateResponse);
    expect(isExerciseResponseComplete('st-e-0-2', { [firstKey]: 'Doar un câmp' })).toBe(false);
  });

  test('a fully answered required exercise is complete', () => {
    expect(isExerciseResponseComplete('st-e-0-2', templateResponse)).toBe(true);
  });

  test('an empty response is incomplete', () => {
    expect(isExerciseResponseComplete('st-e-0-2', completeResponse)).toBe(false);
    expect(isExerciseResponseComplete('st-e-0-2', null)).toBe(false);
  });

  test('module 1 tables accept answers saved under every previous column name', () => {
    const tables = [
      ['st-e-1-1', 'probleme'],
      ['st-e-1-2', 'directii'],
      ['st-e-1-3', 'segmente'],
      ['st-e-1-4', 'solutii'],
      ['st-e-1-5', 'matrice'],
    ];

    for (const [exerciseId, tableId] of tables) {
      const template = getExerciseTemplate(exerciseId);
      const response = Object.fromEntries((template?.fields || [])
        .filter(field => field.type !== 'info')
        .map(field => [field.id, field.type === 'dynamic-table'
          ? JSON.stringify([Object.fromEntries((field.columns || []).map(column => [column, 'Complet']))])
          : field.type === 'checkboxes' ? JSON.stringify(['Da']) : 'Complet']));
      const table = template?.fields?.find(field => field.id === tableId);
      const rows = JSON.parse(response[tableId]);
      for (const [column, aliases] of Object.entries(table?.columnAliases || {})) {
        const oldestAlias = aliases[aliases.length - 1];
        rows[0][oldestAlias] = rows[0][column];
        delete rows[0][column];
      }
      response[tableId] = JSON.stringify(rows);

      expect(isExerciseResponseComplete(exerciseId, response)).toBe(true);
    }
  });

  test('clearing a renamed cell does not resurrect its old value', () => {
    const template = getExerciseTemplate('st-e-1-4');
    const response = Object.fromEntries((template?.fields || [])
      .filter(field => field.type !== 'info')
      .map(field => [field.id, field.type === 'dynamic-table'
        ? JSON.stringify([Object.fromEntries((field.columns || []).map(column => [column, 'Complet']))])
        : 'Complet']));
    const rows = JSON.parse(response.solutii);
    rows[0].Segment = 'Răspunsul vechi';
    rows[0].Segmentul = '';
    response.solutii = JSON.stringify(rows);

    expect(isExerciseResponseComplete('st-e-1-4', response)).toBe(false);
  });
});
