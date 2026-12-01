import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { EXERCISE_TEMPLATES, getExerciseTemplate } from './exerciseData';

describe('START module 8 exercise', () => {
  test('st-e-8-1 resolves only to the Investments executive-summary form', () => {
    const matches = EXERCISE_TEMPLATES.filter(template => template.exerciseId === 'st-e-8-1');
    const template = getExerciseTemplate('st-e-8-1');

    const fields = template?.fields ?? [];
    assert.equal(matches.length, 1);
    assert.equal(template?.title, 'Executive summary și autoevaluarea de investabilitate');
    assert.ok(fields.some(field => field.id === 'exec_summary'));
    assert.equal(fields.some(field => field.id === 'cashflow'), false);
  });
});
