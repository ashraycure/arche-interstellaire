// Textes de l'interface : tout ce que le code demande existe, et chaque valeur montrée dans une fiche a un nom court.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatParameter } from '../src/ui/format.ts';
import { ark, dataset } from './outils.ts';

const texts = dataset.content.interface, ui = join(import.meta.dirname, '../src/ui');
const source = readdirSync(ui).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(join(ui, f), 'utf8')).join('\n');

describe('textes de l\'interface', () => {
  it('a tous ceux que le code nomme', () => {
    const asked = [...source.matchAll(/\bt\('([^']+)'/g)].map((m) => m[1]);
    expect(asked.length).toBeGreaterThan(20);
    expect(asked.filter((key) => !texts[key])).toEqual([]);
  });
  it('nomme chaque valeur montrée dans une fiche, et sait l\'écrire dans les deux langues', () => {
    for (const element of Object.values(dataset.content.elements)) for (const id of element.parameters) {
      expect(texts[`parametre.${id}`], id).toBeDefined();
      for (const language of ['fr', 'en'] as const) expect(formatParameter(dataset.parameters[id], language), id).toBeTruthy();
    }
  });
  it('présente chaque élément qu\'on peut désigner à la souris', () => {
    for (const part of ark.parts) expect(dataset.content.elements[part.element], part.element).toBeDefined();
  });
  it('écrit les valeurs comme on les lit', () => {
    const plain = (id: string, language: 'fr' | 'en'): string => (formatParameter(dataset.parameters[id], language) ?? '').replace(/[\u00a0\u202f]/g, ' ');
    expect(plain('corps.longueur', 'fr')).toBe('10 000 m');
    expect(plain('moteur.nombre', 'en')).toBe('93,312');
    expect(plain('moyeu.pesanteur_max', 'fr')).toBe('0,09 g');
    expect(plain('ocean.part_surface', 'en')).toBe('30%');
    expect(plain('bouclier_carburant.masse', 'fr')).toBe('380 Gt');
  });
  it('crédite l\'auteur sous la bonne forme, avec le lien vers son fil, dès la page elle-même', () => {
    const page = readFileSync(join(ui, '../../index.html'), 'utf8');
    for (const { fr, en } of [texts['credit']]) for (const t of [fr, en]) expect(t).toContain('Gilgamesh d\'Uruk (alias Gilga)');
    expect(page).toContain(`href="${texts['fil.adresse'].fr}"`);
    expect(page.match(/Gilgamesh d'Uruk \(alias Gilga\)<\/a>/g)).toHaveLength(2);
  });
});
