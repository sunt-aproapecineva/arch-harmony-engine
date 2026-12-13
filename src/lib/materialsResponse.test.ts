import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getExerciseTemplate } from './exerciseData';
import { renderMaterialResponse } from './materialsResponse';

describe('materials response formatting', () => {
  test('renamed worksheet columns keep their saved answers in exports', () => {
    const template = getExerciseTemplate('st-e-1-4');
    const field = template?.fields?.find(item => item.id === 'solutii');
    const row = Object.fromEntries((field?.columns || []).map(column => [column, 'Răspuns complet']));
    const column = 'Dezavantajul soluției actuale (ce anume NU rezolvă bine sau unde eșuează)';
    row['Limita ei'] = row[column] ?? '';
    delete row[column];

    const rendered = renderMaterialResponse(JSON.stringify([row]), template, field);
    assert.ok(rendered.includes('Răspuns complet'));
    assert.equal(rendered.includes('Fără răspuns'), false);
  });
});
