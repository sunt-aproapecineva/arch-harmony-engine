import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { getExerciseTemplate, readExerciseTableCell } from './exerciseData';
import { isExerciseResponseComplete } from './exerciseCompletion';

const WHO = 'Cine trăiește situația (persoana / rolul exact)';
const BLOCKED = 'Ce se blochează concret (fără a numi soluția ta)';
const RESULT = 'Ce rezultat vrea clientul să obțină';
const COST = 'Costul ne-rezolvării (bani / timp / stres)';
const EVIDENCE = 'Dovada sau frecvența (de unde știi că e reală)';
const URGENCY = 'Filtrul de urgență';

describe('START Harta problemelor', () => {
  test('uses the agreed natural question order and urgency choices', () => {
    const table = getExerciseTemplate('st-e-1-1')?.fields?.find(field => field.id === 'probleme');
    assert.deepEqual(table?.columns, [WHO, BLOCKED, RESULT, COST, EVIDENCE, URGENCY]);
    assert.deepEqual(table?.columnOptions?.[URGENCY], ['Urgentă', 'Doar o neplăcere']);
  });

  test('keeps the old conclusion and adds the real-person validation question', () => {
    const fields = getExerciseTemplate('st-e-1-1')?.fields ?? [];
    assert.equal(fields.find(field => field.id === 'concluzie')?.label, 'Cele 2–3 probleme cu cea mai mare durere sau cost');
    assert.equal(fields.find(field => field.id === 'acces_validare')?.label, 'La care probleme poți vorbi săptămâna aceasta cu 3–5 oameni reali?');
  });

  test('reads answers saved under both previous generations of column labels', () => {
    const table = getExerciseTemplate('st-e-1-1')?.fields?.find(field => field.id === 'probleme');
    const previousRow = {
      'Cine trăiește problema (persoana / rolul exact)': 'Manager de logistică',
      'Problema concretă (ce se blochează / ce nu funcționează azi)': 'Confirmă manual livrările',
      'Rezultatul dorit de client (ce vrea să obțină concret)': 'Livrări confirmate la timp',
      'Costul sau pierderea clientului (bani pierduți / ore irosite / stres)': '4 ore pe săptămână',
      'De ce merită rezolvată (ce dovadă ai că e o durere reală)': 'Am observat procesul direct',
    };
    for (const [column, answer] of [[WHO, previousRow['Cine trăiește problema (persoana / rolul exact)']], [BLOCKED, previousRow['Problema concretă (ce se blochează / ce nu funcționează azi)']], [RESULT, previousRow['Rezultatul dorit de client (ce vrea să obțină concret)']], [COST, previousRow['Costul sau pierderea clientului (bani pierduți / ore irosite / stres)']], [EVIDENCE, previousRow['De ce merită rezolvată (ce dovadă ai că e o durere reală)']]] as const) {
      assert.equal(readExerciseTableCell(previousRow, column, table?.columnAliases), answer);
    }

    const oldestRow = {
      'Cine o trăiește': 'Mamă cu 2 copii',
      'Problema — ce se întâmplă acum': 'Pierde timp la cumpărături',
      'Rezultatul dorit': 'Cumpărături mai rapide',
      'Costul principal (bani / timp / efort-stres)': '2 ore pe săptămână',
      'Observația ta — de ce merită explorată': 'Mi-a povestit direct',
    };
    assert.equal(readExerciseTableCell(oldestRow, WHO, table?.columnAliases), 'Mamă cu 2 copii');
    assert.equal(readExerciseTableCell(oldestRow, BLOCKED, table?.columnAliases), 'Pierde timp la cumpărături');
    assert.equal(readExerciseTableCell(oldestRow, RESULT, table?.columnAliases), 'Cumpărături mai rapide');
    assert.equal(readExerciseTableCell(oldestRow, COST, table?.columnAliases), '2 ore pe săptămână');
    assert.equal(readExerciseTableCell(oldestRow, EVIDENCE, table?.columnAliases), 'Mi-a povestit direct');
  });

  test('requires the new urgency filter and validation answer without discarding old work', () => {
    const response = {
      probleme: JSON.stringify([{
        'Cine o trăiește': 'Manager de logistică',
        'Problema — ce se întâmplă acum': 'Confirmă manual livrările',
        'Rezultatul dorit': 'Livrări confirmate la timp',
        'Costul principal (bani / timp / efort-stres)': '4 ore pe săptămână',
        'Observația ta — de ce merită explorată': 'Am observat procesul direct',
      }]),
      concluzie: 'Confirmarea manuală și întârzierile de livrare',
      acces_validare: 'Pot vorbi cu trei manageri din rețeaua mea',
    };
    assert.equal(isExerciseResponseComplete('st-e-1-1', response), false);
    const rows = JSON.parse(response.probleme) as Record<string, string>[];
    rows[0][URGENCY] = 'Urgentă';
    assert.equal(isExerciseResponseComplete('st-e-1-1', { ...response, probleme: JSON.stringify(rows) }), true);
  });
});
