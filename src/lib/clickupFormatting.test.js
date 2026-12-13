import { describe, expect, test } from 'bun:test';
import { exercisesForModule, shouldApplyModuleStatus, buildBriefingComment, buildModuleMarkdown, clickUpModuleStatus, courseIdForExercise, hasMeaningfulResponse, mergeClickUpStudentDescription, moduleIdForExercise, normalizeClickUpStudentName, renderResponseMarkdown } from './clickupFormatting';
import { getCourseModules } from './content';
import { getExerciseTemplate } from './exerciseData';

describe('ClickUp student content formatting', () => {
  test('exercise ids resolve to their own course and module', () => {
    expect(courseIdForExercise('st-e-7-1')).toBe('start');
    expect(courseIdForExercise('e-0-1')).toBe('business');
    expect(moduleIdForExercise('start', 'st-e-7-1')).toBe('st-m-7');
  });

  test('empty worksheet rows do not count as completed answers', () => {
    expect(hasMeaningfulResponse({ rows: [{}, { a: '' }] })).toBe(false);
    expect(hasMeaningfulResponse({ rows: [{}, { a: 'Client real' }] })).toBe(true);
  });

  test('module markdown contains every exercise and readable field labels', () => {
    const mod = getCourseModules('start').find(item => item.id === 'st-m-7');
    expect(mod).toBeDefined();
    const template = getExerciseTemplate('st-e-7-1');
    const response = { receptie: [{ 'Zonă': 'Ofertă', 'Dovada observată + statut': 'Interviu verificat' }] };
    const rendered = renderResponseMarkdown(response, template);
    expect(rendered).toContain('Rândul 1');
    expect(rendered).toContain('Ofertă');
    expect(rendered).not.toContain('{');
    const markdown = buildModuleMarkdown(mod, { 'st-e-7-1': response });
    expect(markdown).toContain('Exercițiul 7.1');
    expect(markdown).toContain('Exercițiul 7.2');
    expect(clickUpModuleStatus(mod, { 'st-e-7-1': response })).toBe('in progres');
  });

  test('renamed worksheet columns keep their saved answers in ClickUp', () => {
    const template = getExerciseTemplate('st-e-1-4');
    const field = template?.fields?.find(item => item.id === 'solutii');
    const row = Object.fromEntries((field?.columns || []).map(column => [column, 'Răspuns complet']));
    const column = 'Dezavantajul soluției actuale (ce anume NU rezolvă bine sau unde eșuează)';
    row['Limita ei'] = row[column];
    delete row[column];

    const rendered = renderResponseMarkdown({ solutii: [row] }, template);
    expect(rendered).toContain('Răspuns complet');
    expect(rendered).not.toContain('_Niciun răspuns salvat._');
  });

  test('module status: lesson started → in progres, all exercises → spre aprobare, mentor statuses kept', () => {
    const mod = getCourseModules('start').find(m => exercisesForModule(m).length > 0 && m.lessons.length > 0);
    expect(clickUpModuleStatus(mod, {})).toBe('de facut');
    expect(clickUpModuleStatus(mod, {}, [mod.lessons[0].id])).toBe('in progres');
    const all = Object.fromEntries(exercisesForModule(mod).map(e => [e.id, 'răspuns']));
    expect(clickUpModuleStatus(mod, all)).toBe('spre aprobare');
    expect(shouldApplyModuleStatus('facut')).toBe(false);
    expect(shouldApplyModuleStatus('blocat')).toBe(false);
    expect(shouldApplyModuleStatus('IN PROGRES')).toBe(true);
  });

  test('student matching tolerates reversed names and diacritics', () => {
    expect(normalizeClickUpStudentName('Taralunga Eugeniu')).toBe(normalizeClickUpStudentName('Eugeniu Taralunga'));
    expect(normalizeClickUpStudentName('Ciobănescu Andrei')).toBe(normalizeClickUpStudentName('Andrei Ciobanescu'));
  });

  test('platform context preserves mentor notes and replaces only its own marked block', () => {
    const first = mergeClickUpStudentDescription('Notițe mentor\nTelefon: 070000000', '## Elev\n- **Email:** elev@example.com');
    expect(first).toContain('Notițe mentor');
    expect(first).toContain('AA_PLATFORM_CONTEXT_START');
    const second = mergeClickUpStudentDescription(first, '## Elev\n- **Email:** nou@example.com');
    expect(second).toContain('Notițe mentor');
    expect(second).toContain('nou@example.com');
    expect(second).not.toContain('- **Email:** elev@example.com');
    expect(second.match(/AA_PLATFORM_CONTEXT_START/g)).toHaveLength(1);
  });

  test('briefing comment keeps the saved summary without generating new content', () => {
    const comment = buildBriefingComment('## 1. Cine e elevul\nText real', '2026-11-21T10:00:00.000Z');
    expect(comment).toContain('Briefing AI');
    expect(comment).toContain('Text real');
    expect(comment).toContain('Actualizat automat');
  });
});
