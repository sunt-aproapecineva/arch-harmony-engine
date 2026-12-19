// Variante de răspuns preluate din exercițiile anterioare ale aceluiași elev.
// Doar citire: valoarea aleasă se salvează ca text simplu în exercițiul curent.
import { getExerciseTemplate, readExerciseTableCell, type ExerciseSource, type ExerciseTemplate } from './exerciseData';

/** Răspunsurile salvate ale elevului, pe ID de exercițiu. */
export type ExerciseResponses = Record<string, unknown>;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const text = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : typeof value === 'number' && Number.isFinite(value) ? String(value) : '';

function parseRows(value: unknown): Record<string, unknown>[] {
  let parsed: unknown = value;
  if (typeof value === 'string') {
    try { parsed = JSON.parse(value); } catch { return []; }
  }
  return Array.isArray(parsed) ? parsed.filter(isRecord) : [];
}

/** Lista unică a răspunsurilor deja date, în ordinea surselor. */
export function resolveExerciseSuggestions(
  sources: ExerciseSource[] | undefined,
  responses: ExerciseResponses,
): string[] {
  const found: string[] = [];
  for (const source of sources ?? []) {
    const data = responses[source.exerciseId];
    if (!isRecord(data)) continue;
    const raw = data[source.fieldId];
    if (!source.columns) {
      const answer = text(raw);
      if (answer) found.push(answer);
      continue;
    }
    const aliases = getExerciseTemplate(source.exerciseId)?.fields
      ?.find(field => field.id === source.fieldId)?.columnAliases;
    for (const row of parseRows(raw)) {
      const parts = source.columns.map(column => text(readExerciseTableCell(row, column, aliases))).filter(Boolean);
      if (parts.length) found.push(parts.join(' — '));
    }
  }
  return [...new Set(found)];
}

/** Exercițiile anterioare din care un șablon își ia variantele. */
export function sourceExerciseIds(template: ExerciseTemplate): string[] {
  const ids = new Set<string>();
  for (const field of template.fields ?? []) {
    const all = [
      ...(field.sources ?? []),
      ...Object.values(field.columnSources ?? {}).flat(),
      ...(field.compose?.parts ?? []).flatMap(part => part.sources),
    ];
    for (const source of all) if (source.exerciseId !== template.exerciseId) ids.add(source.exerciseId);
  }
  return [...ids];
}

/** Completează propoziția-șablon; părțile nealese rămân ca [etichetă]. */
export function composeSentence(
  template: string,
  parts: { key: string; label: string }[],
  picks: Record<string, string>,
): string {
  return parts.reduce(
    (sentence, part) => sentence.replace(`{${part.key}}`, picks[part.key]?.trim() || `[${part.label}]`),
    template,
  );
}
