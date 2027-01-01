// La liste de ce qui ne suit pas (contenu/representation/ecarts.yaml) confrontée à ce que le balayage trouve.
import { readFileSync } from 'node:fs';
import type { Dataset } from '../../src/data/content.ts';
import { DOCUMENTATION, type Finding } from './balayage.ts';
import type { Control, SweepRules } from './invariants.ts';

export type Fate = 'etape' | 'P4' | 'P7' | 'admis';
/** Une ligne de la liste : chaque valeur y est en défaut pour chaque sujet, sous ce contrôle. */
export interface Gap { readonly values: readonly string[]; readonly control: Control; readonly subjects: readonly string[]; readonly reason: string; readonly fate: Fate; readonly family: string | null }

const read = (name: string): unknown => JSON.parse(readFileSync(new URL(`../../genere/${name}.json`, import.meta.url), 'utf8'));
/** Données compilées, règles du balayage et liste. */
export function loadSweep(): { readonly data: Dataset; readonly rules: SweepRules; readonly gaps: readonly Gap[] } {
  const { gaps, ...rules } = read('balayage') as SweepRules & { gaps: Gap[] };
  return { data: { parameters: read('parametres'), cells: read('carte'), river: read('fleuve'), biomes: read('milieux'), nomenclature: read('nomenclature'), content: read('contenu') } as Dataset, rules, gaps };
}

/** Contrôles qui regardent l'arche entière : un balayage limité à quelques pièces les laisse de côté. */
const WHOLE: ReadonlySet<Control> = new Set(['encombrement', 'masse_volumique', 'parts', 'sans_effet']);
const keyOf = (value: string, control: string, subject: string): string => `${value} | ${control} | ${subject}`;

export interface Verdict {
  /** Défauts que la liste ne connaît pas. */
  readonly unknown: readonly Finding[];
  /** Lignes de la liste dont le défaut n'existe plus. */
  readonly stale: readonly string[];
  /** Défauts inscrits deux fois. */
  readonly repeated: readonly string[];
}
/** `parts` : les pièces auxquelles le balayage s'est limité ; `moved` : les valeurs qu'il a déplacées. */
export function judge({ findings, moved }: { readonly findings: readonly Finding[]; readonly moved: readonly string[] }, gaps: readonly Gap[], { parts, partial = false }: { readonly parts?: readonly string[]; readonly partial?: boolean } = {}): Verdict {
  const found = new Set(findings.map((f) => keyOf(f.value, f.control, f.subject))), listed = new Set<string>(), stale: string[] = [], repeated: string[] = [], tried = new Set([DOCUMENTATION, ...moved]);
  for (const gap of gaps) for (const value of gap.values) for (const subject of gap.subjects) {
    const key = keyOf(value, gap.control, subject);
    if (listed.has(key)) repeated.push(key);
    listed.add(key);
    // Ce que ce balayage-ci n'a pas regardé ne peut pas être dit réparé.
    const looked = (!parts || (!WHOLE.has(gap.control) && subject.split(' + ').some((id) => parts.includes(id)))) && (!partial || tried.has(value));
    if (looked && !found.has(key)) stale.push(key);
  }
  return { unknown: findings.filter((f) => !listed.has(keyOf(f.value, f.control, f.subject))), stale, repeated };
}

/** Une ligne par défaut, les deux sens réunis. */
export function describe(findings: readonly Finding[]): string[] {
  const lines = new Map<string, string[]>();
  for (const f of findings) { const key = keyOf(f.value, f.control, f.subject), text = `${f.sign > 0 ? '↑ ' : f.sign < 0 ? '↓ ' : ''}${f.text}`; lines.set(key, [...(lines.get(key) ?? []), text]); }
  return [...lines].map(([key, texts]) => `${key} : ${texts.join(' ; ')}`);
}

/** Les défauts écrits comme dans la liste, groupés : même contrôle et mêmes sujets, puis mêmes valeurs. Raison et sort restent à écrire. */
export function asYaml(findings: readonly Finding[]): string {
  const byValue = new Map<string, Set<string>>();
  for (const { value, control, subject } of findings) { const key = `${control}\n${value}`; byValue.set(key, (byValue.get(key) ?? new Set()).add(subject)); }
  const groups = new Map<string, string[]>();
  for (const [key, subjects] of byValue) { const [control, value] = key.split('\n'), group = `${control}\n${[...subjects].sort().join(', ')}`; groups.set(group, [...(groups.get(group) ?? []), value]); }
  return [...groups].map(([key, values]) => { const [control, subjects] = key.split('\n'); return `  - {valeurs: [${values.map((v) => (v.includes('#') ? `"${v}"` : v)).join(', ')}], controle: ${control}, sujets: [${subjects}], sort: etape, raison: "à écrire"}`; }).join('\n');
}
