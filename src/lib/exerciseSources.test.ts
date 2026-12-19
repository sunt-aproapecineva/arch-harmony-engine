import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getExerciseTemplate } from './exerciseData';
import { isExerciseResponseComplete } from './exerciseCompletion';
import { composeSentence, resolveExerciseSuggestions, sourceExerciseIds } from './exerciseSources';

const field = (exerciseId: string, fieldId: string) =>
  getExerciseTemplate(exerciseId)?.fields?.find(item => item.id === fieldId);

describe('START Modulul 1 — răspunsuri preluate între exerciții', () => {
  test('1.3 offers the problems from 1.1, including answers saved under old column names', () => {
    const responses = {
      'st-e-1-1': {
        probleme: JSON.stringify([
          { 'Cine o trăiește': 'Proprietar de cafenea', 'Problema — ce se întâmplă acum': 'Adună bonuri duminica noaptea' },
          { 'Cine trăiește situația (persoana / rolul exact)': 'Mamă cu 2 copii', 'Ce se blochează concret (fără a numi soluția ta)': 'Pierde timp la cumpărături' },
          {},
        ]),
      },
    };
    assert.deepEqual(resolveExerciseSuggestions(field('st-e-1-3', 'probleme_alese')?.sources, responses), [
      'Proprietar de cafenea — Adună bonuri duminica noaptea',
      'Mamă cu 2 copii — Pierde timp la cumpărături',
    ]);
  });

  test('1.4 and 1.5 offer the segments from 1.3, and 1.5 the advantages from 1.2', () => {
    const responses = {
      'st-e-1-2': { experienta: 'Am lucrat 5 ani în logistică', directii: JSON.stringify([{ 'Avantajul meu concret': 'Cunosc 12 proprietari' }]) },
      'st-e-1-3': { segmente: JSON.stringify([{ Cine: 'Proprietar de magazin mic' }, { 'Cine este omul sau rolul exact': 'Manager de salon' }]) },
    };
    const segments = ['Proprietar de magazin mic', 'Manager de salon'];
    assert.deepEqual(resolveExerciseSuggestions(field('st-e-1-4', 'solutii')?.columnSources?.['Segmentul'], responses), segments);
    const matrix = field('st-e-1-5', 'matrice');
    assert.deepEqual(resolveExerciseSuggestions(matrix?.columnSources?.['Segmentul candidat (din Exercițiile 1.3 și 1.4)'], responses), segments);
    assert.deepEqual(resolveExerciseSuggestions(matrix?.columnSources?.['Avantajul meu pe acest segment'], responses), ['Cunosc 12 proprietari', 'Am lucrat 5 ani în logistică']);
  });

  test('no earlier answers means no suggestions, and only earlier exercises are loaded', () => {
    assert.deepEqual(resolveExerciseSuggestions(field('st-e-1-3', 'probleme_alese')?.sources, {}), []);
    assert.deepEqual(sourceExerciseIds(getExerciseTemplate('st-e-1-5')!).sort(), ['st-e-1-1', 'st-e-1-2', 'st-e-1-3', 'st-e-1-4']);
  });

  test('the final sentence is assembled from the chosen answers', () => {
    const compose = field('st-e-1-5', 'propozitie')?.compose;
    assert.ok(compose);
    assert.equal(
      composeSentence(compose.template, compose.parts, { segment: 'proprietari de cafenele mici', problema: 'pierd comenzi la orele de vârf' }),
      'Aleg să testez proprietari de cafenele mici, care se confruntă cu pierd comenzi la orele de vârf, pentru că [dovada principală].',
    );
  });

  test('exercises use "segment" instead of "nișă" in what the student fills in', () => {
    for (const id of ['st-e-1-2', 'st-e-1-3', 'st-e-1-4', 'st-e-1-5']) {
      const template = getExerciseTemplate(id);
      const labels = [template?.title, ...(template?.fields ?? []).flatMap(item => [item.label, ...(item.columns ?? [])])];
      for (const label of labels) assert.doesNotMatch(label ?? '', /niș/i);
    }
  });

  test('answers finished before the simplification stay complete', () => {
    const old = {
      info: '',
      matrice: JSON.stringify([{
        'Nișa (cine + situație + problemă)': 'Cafenele mici', 'Problema produce acțiune? (eliminatoriu)': 'DA',
        'Pot ajunge la client? (eliminatoriu)': 'DA', 'Golul soluției actuale': 'Comenzi manuale',
        'Avantajul meu de start': 'Cunosc 12 proprietari', 'Spațiu de creștere': 'Medie', 'Dovezi disponibile acum': '5 discuții',
      }]),
      nisa_aleasa: 'Cafenele mici', motiv: 'Dovezi', ipoteza: 'Vor plăti',
      praguri: JSON.stringify([{ 'Tipul dovezii': 'Precomenzi', 'Continuu dacă…': '3', 'Pivotez dacă…': '0' }]),
      propozitie: 'Aleg să testez cafenele mici.',
    };
    assert.equal(isExerciseResponseComplete('st-e-1-5', old), true);
    assert.equal(isExerciseResponseComplete('st-e-1-3', {
      probleme_alese: 'Comenzi pierdute',
      segmente: JSON.stringify([{ 'Denumirea internă': 'Cafenele', Cine: 'Proprietar', 'Situația / contextul': 'Ora de vârf', 'Problema concretă': 'Pierde comenzi', 'Momentul / ocazia': 'Dimineața', 'Așteptarea principală (rapiditate, preț, confort, premium, personalizare…)': 'Rapiditate' }]),
      verificare: JSON.stringify(['Am 5–7 segmente distincte']),
    }), true);
  });
});
