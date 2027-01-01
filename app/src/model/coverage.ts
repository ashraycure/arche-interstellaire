// Couverture de la nomenclature : quels éléments actuels la maquette montre, par quelles pièces, et pourquoi les autres manquent.
import type { Part } from '../app/contracts.ts';
import type { AbsenceReason, AbsentElement, NomenclatureElement } from '../data/content.ts';

export interface CoverageRow {
  readonly element: string;
  readonly name: string;
  readonly status: NomenclatureElement['status'];
  /** `piece` : représenté ; `ensemble` : représenté par ses parties ; `absent` : voir reason. */
  readonly coverage: 'piece' | 'ensemble' | 'absent';
  readonly parts: readonly string[];
  readonly reason?: AbsenceReason;
  readonly text?: string;
}

/** Table des éléments actuels, et des autres si une pièce les montre. Les incohérences vont dans `faults`. */
export function buildCoverage(nomenclature: readonly NomenclatureElement[], parts: readonly Part[], absent: readonly AbsentElement[]): { rows: readonly CoverageRow[]; faults: readonly string[] } {
  const faults: string[] = [], known = new Set(nomenclature.map((e) => e.id)), reasons = new Map(absent.map((a) => [a.element, a])), shown = new Map<string, string[]>();
  for (const part of parts) for (const element of [part.element, ...part.includes]) {
    if (!known.has(element)) faults.push(`pièce ${part.id} : élément absent de la nomenclature « ${element} »`);
    shown.set(element, [...(shown.get(element) ?? []), part.id]);
  }
  const children = (id: string): NomenclatureElement[] => nomenclature.filter((e) => e.parent === id);
  const below = (id: string): string[] => children(id).flatMap((c) => [...(shown.get(c.id) ?? []), ...below(c.id)]);
  const rows: CoverageRow[] = [];
  for (const { id, name, status } of nomenclature) {
    const own = shown.get(id), reason = reasons.get(id);
    if (status !== 'actuel' && !own) continue;
    const row = { element: id, name, status };
    if (own) {
      rows.push({ ...row, coverage: 'piece', parts: own });
      if (reason) faults.push(`${id} : représenté par ${own.join(', ')}, et pourtant dans couverture.yaml`);
    } else if (reason) rows.push({ ...row, coverage: 'absent', parts: [], reason: reason.reason, text: reason.text });
    else {
      const inherited = [...new Set(below(id))];
      if (!inherited.length) faults.push(`${id} : ni représenté, ni dans couverture.yaml`);
      rows.push({ ...row, coverage: 'ensemble', parts: inherited });
    }
  }
  return { rows, faults };
}
