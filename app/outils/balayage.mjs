// Balayage des valeurs : chaque valeur que le modèle lit est déplacée seule, l'arche est refaite en mémoire, les invariants sont vérifiés.
//
//   npm run balayage                               toute l'arche, comme npm test, avec le détail
//   npm run balayage -- --pieces skirt,rear-cone   seulement ces pièces (et ce qu'elles touchent)
//   npm run balayage -- --valeurs "^corps\."       seulement ces valeurs (expression régulière)
//   npm run balayage -- --tout                     montre aussi les défauts déjà inscrits dans ecarts.yaml
//   npm run balayage -- --complet                  ajoute un grand déplacement, de 30 % : pour information, hors de la liste
//   npm run balayage -- --bilan                    valeurs lues, effets, réglages lus, nombres en dur
//
// Sur les données déjà compilées : lancer « npm run compiler » après avoir changé un fichier de contenu. Sort en erreur si la liste ne dit pas ce
// que le balayage trouve. Mode d'emploi : LISEZMOI.md, « Balayer les valeurs ».
import { parseArgs } from 'node:util';
import { sweepAll } from '../tests/balayage/ensemble.ts';
import { AMPLITUDE } from '../tests/balayage/valeurs.ts';
import { asYaml, describe, judge, loadSweep } from '../tests/balayage/liste.ts';
import { hardCoded } from '../tests/balayage/litteraux.ts';

const WIDE = 0.3;
const { values: options } = parseArgs({ options: { pieces: { type: 'string' }, valeurs: { type: 'string' }, fils: { type: 'string' }, tout: { type: 'boolean' }, complet: { type: 'boolean' }, bilan: { type: 'boolean' } } });
const parts = options.pieces?.split(',').map((p) => p.trim()), pattern = options.valeurs, threads = options.fils ? Number(options.fils) : undefined;
const request = { ...(parts && { parts }), ...(pattern && { pattern }), ...(threads && { threads }) };
const { data, gaps } = loadSweep(), start = performance.now();
const result = await sweepAll(request), verdict = judge(result, gaps, { ...(parts && { parts }), partial: Boolean(pattern) });
const title = (text) => console.log(`\n── ${text}`), print = (lines) => { for (const line of lines) console.log(`  ${line}`); };

const faulty = new Set(result.findings.filter((f) => f.control !== 'sans_effet' && f.sign !== 0).map((f) => f.value)), still = result.findings.filter((f) => f.control === 'sans_effet').length;
console.log(`${result.moved.length} valeurs déplacées de ${100 * AMPLITUDE} % (un pour un nombre de pièces), dans les deux sens, en ${((performance.now() - start) / 1000).toFixed(1)} s : ${result.moved.length - faulty.size - still} suivent, ${faulty.size} ont un défaut, ${still} n'agissent sur aucune pièce.`);
if (options.tout) {
  title('Tout ce que le balayage trouve'); print(describe(result.findings));
  title('Valeurs déduites, déplacées contre leur propre formule : pour information, hors de la liste'); print(describe(result.contradicted));
}
if (options.bilan) {
  const of = (test) => result.values.filter(test).length;
  title('Valeurs');
  print([`lues par le modèle : ${result.reading.parameters.size} paramètres ; avec celles dont elles dépendent, ${result.values.length} nombres, dont ${of((v) => v.read)} lus, ${of((v) => v.kind === 'libre')} libres, ${of((v) => v.kind === 'sourcee')} donnés par l'auteur et retrouvés par une formule, ${of((v) => v.kind === 'deduite')} déduits`, `sans nombre : ${result.notNumeric.join(', ') || 'aucune'}`]);
  title('Pièces que chaque valeur déplace');
  print([...result.effects].map(([id, moved]) => `${id} : ${moved.join(', ') || 'aucune'}`));
  title('Réglages de representation/ lus par le modèle');
  print([result.reading.settings.join(', ')]);
  title('Nombres en dur dans les formules et les liaisons, qui valent un autre paramètre (pour les valeurs que le balayage atteint)');
  const reached = new Set(result.values.map((v) => v.parameter));
  print(hardCoded(data.parameters, data.content.representation.links).filter((l) => reached.has(l.formula)).map((l) => `${l.formula} : ${l.value} ${l.copies.length ? `= ${l.copies.join(', ')}` : '(sans correspondance)'} dans « ${l.text} »`));
}
if (options.complet) {
  const wide = await sweepAll({ ...request, amplitude: WIDE }), known = new Set(result.findings.map((f) => `${f.value} ${f.control} ${f.subject}`));
  title(`À ${100 * WIDE} %, en plus de ce qui précède`);
  print(describe(wide.findings.filter((f) => !known.has(`${f.value} ${f.control} ${f.subject}`))));
}
if (verdict.unknown.length) {
  title('Défauts absents de contenu/representation/ecarts.yaml');
  print(describe(verdict.unknown));
  title('À corriger dans la pièce ou par une liaison ; sinon, à inscrire, avec sa raison et son sort');
  console.log(asYaml(verdict.unknown));
}
if (verdict.stale.length) { title("Défauts inscrits qui n'existent plus : les retirer de ecarts.yaml"); print(verdict.stale); }
if (verdict.repeated.length) { title('Défauts inscrits deux fois'); print(verdict.repeated); }
const failed = verdict.unknown.length + verdict.stale.length + verdict.repeated.length > 0;
if (!failed) console.log('La liste dit tout ce que le balayage trouve, et rien de plus.');
process.exitCode = failed ? 1 : 0;
