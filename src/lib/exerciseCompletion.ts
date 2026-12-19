import { getExerciseTemplate, readExerciseTableCell, type ExerciseTemplate, type FormField } from './exerciseData';

const text = (value: unknown): string => {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  return '';
};

const record = (value: unknown): Record<string, any> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, any>
    : {};

const answered = (value: unknown): boolean => value !== undefined && value !== null && text(value) !== '';

function parseJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  try { return JSON.parse(value); } catch { return undefined; }
}

function rowsAreComplete(
  value: unknown,
  columns: string[],
  columnAliases?: Record<string, string[]>,
  optionalColumns: string[] = [],
): boolean {
  const parsed = parseJson(value);
  if (!Array.isArray(parsed)) return false;
  const rows = parsed.map(record);
  const cell = (row: Record<string, any>, column: string) =>
    readExerciseTableCell(row, column, columnAliases);
  const started = rows.filter(row => columns.some(column => answered(cell(row, column))));
  const required = columns.filter(column => !optionalColumns.includes(column));
  return started.length > 0 && started.every(row => required.every(column => answered(cell(row, column))));
}

function fieldIsComplete(field: FormField, values: Record<string, any>): boolean {
  const value = values[field.id];
  if (field.type === 'textarea' || field.type === 'input') return answered(value);
  if (field.type === 'checkboxes') {
    const selected = parseJson(value);
    return Array.isArray(selected) && selected.length > 0;
  }
  if (field.type === 'dynamic-table') return rowsAreComplete(value, field.columns || [], field.columnAliases, field.optionalColumns);
  return true;
}

function startedRowsAreComplete(value: unknown, fields: string[]): boolean {
  return rowsAreComplete(value, fields);
}

function allKeysAnswered(values: Record<string, any>, keys: string[]): boolean {
  return keys.every(key => answered(values[key]));
}

function allKeysTrue(values: Record<string, any>, keys: string[]): boolean {
  return keys.every(key => values[key] === true);
}

function hasMeaningfulValue(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasMeaningfulValue);
  if (value !== null && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .filter(([key]) => key !== 'id')
      .some(([, nested]) => hasMeaningfulValue(nested));
  }
  return answered(value) || typeof value === 'boolean';
}

/**
 * Un răspuns este complet numai când toate câmpurile editabile ale șablonului
 * au primit un răspuns. Rândurile complet goale din tabele dinamice sunt ignorate,
 * dar un rând început trebuie terminat. Casetele informative nu sunt câmpuri.
 */
export function isExerciseResponseComplete(exerciseId: string, response: unknown): boolean {
  const template = getExerciseTemplate(exerciseId) as ExerciseTemplate | undefined;
  if (!template || response === null || response === undefined) return false;
  const data = record(response);

  switch (template.type) {
    case 'form-fields':
      return (template.fields || [])
        .filter(field => field.type !== 'info')
        .every(field => fieldIsComplete(field, data));

    case 'dynamic-table': {
      const table = template.fields?.find(field => field.type === 'dynamic-table');
      return !!table && rowsAreComplete(response, table.columns || [], table.columnAliases);
    }

    case 'checklist':
      return (template.items || []).length > 0 && (template.items || []).every(item => data[item.id] === true);

    case 'quiz':
      return (template.questions || []).length > 0 && (template.questions || []).every(question => answered(data[question.id]));

    case 'quiz-mcq':
      return (template.situations || []).length > 0 && (template.situations || []).every(situation => answered(data[situation.id]));

    case 'activity-audit':
      return startedRowsAreComplete(data.rows, ['activity', 'percentage', 'role']) && answered(data.conclusion);

    case 'bottleneck-map': {
      const rows = Array.isArray(data.rows) ? data.rows.map(record) : [];
      const started = rows.filter(row => ['situation', 'wasNecessary', 'reason', 'time'].some(key => answered(row[key])));
      return started.length > 0 && started.every(row =>
        answered(row.situation) && answered(row.wasNecessary) && answered(row.time) &&
        (row.wasNecessary !== 'nu' || answered(row.reason))) && answered(data.conclusion);
    }

    case 'absence-test':
      return startedRowsAreComplete(data.rows, ['scenario', 'gravity', 'causedBy']) && answered(data.conclusion);

    case 'diagnostic-grid':
      return allKeysAnswered(record(data.answers), Array.from({ length: 50 }, (_, index) => `d${index + 1}`)) && answered(data.commitment);

    case 'partnership-diagnostic': {
      const baseComplete = Array.isArray(data.selectedTypes) && data.selectedTypes.length > 0 &&
        allKeysAnswered(data, ['p1_recognition', 'p1_problem', 'p1_duration', 'p2_solution', 'p2_step', 'p2_date']) &&
        typeof data.hasPartner === 'boolean';
      if (!baseComplete) return false;
      if (data.hasPartner) {
        const keys = Array.from({ length: 6 }, (_, index) => `q${index}`);
        return allKeysAnswered(record(data.p3_me), keys) && allKeysAnswered(record(data.p3_partner), keys) && answered(data.p3_date);
      }
      return allKeysAnswered(data, ['ind_a', 'ind_b', 'ind_c']);
    }

    case 'foundation-manifest':
      return allKeysAnswered(data, [
        'm_prob', 'm_cine', 'm_cum', 'm_sch', 'm_final',
        'v_desc', 'v_ca', 'v_ang', 'v_piete', 'v_poz', 'v_final',
        'val_apreciez', 'val_intolerat', 'val_descriere',
        ...Array.from({ length: 5 }, (_, index) => [`val_v${index + 1}`, `val_b${index + 1}`]).flat(),
      ]);

    case 'quality-checklist':
      return allKeysTrue(data, [
        'q_m1', 'q_m2', 'q_m3', 'q_m4', 'q_v1', 'q_v2', 'q_v3', 'q_v4',
        'q_val1', 'q_val2', 'q_val3', 'q_val4', 'q_val5', 'q_g1', 'q_g2', 'q_g3',
      ]);

    case 'team-feedback-report': {
      const objections = Array.isArray(data.obiectii) ? data.obiectii : [];
      return allKeysAnswered(data, ['s1_parti', 's1_bine', 's1_surprins', 's3_neclar', 's3_schimba', 's4_ritual', 's4_data']) &&
        rowsAreComplete(objections, ['ob', 'raspuns']) &&
        allKeysTrue(record(data.checklist), ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
    }

    case 'manifest-preview':
      return allKeysAnswered(data, ['firma', 'data']);

    case 'function-roles': {
      const fnId = text(data.fnId);
      if (!fnId) return false;
      const current = record(record(data.byFunction)[fnId] || response);
      return answered(current.produs) && answered(current.flux) && rowsAreComplete(current.rows, ['rol', 'persoana', 'ceFace', 'produs']);
    }

    case 'miro-org':
      return allKeysAnswered(data, ['miroUrl', 'rosii', 'primaPozitie', 'schimbare']);

    case 'decision-matrix': {
      const roles = Array.isArray(data.roles) ? data.roles.map(record) : [];
      const rolesComplete = roles.length > 0 && roles.every(role => answered(role.role) &&
        ['alone', 'manager', 'ceo'].every(key => Array.isArray(role[key]) && role[key].some(answered)));
      return rolesComplete && (template.dmReflection || []).every(field => answered(record(data.reflection)[field.id]));
    }

    default:
      return hasMeaningfulValue(response);
  }
}
