// Contrôle de compatibilité : ouvre chaque scène d'un candidat dans Firefox installé, sans fenêtre, et dit si elle s'affiche.
// Aucune mesure de cadence ici : seul Chromium donne les compteurs de mesurer.mjs.
//
//   node prototypes/commun/verifier-firefox.mjs --candidat three [--backend …] [--scene …] [--delai s] [--captures dossier]
//
// Variable FIREFOX : chemin de l'exécutable si la détection échoue.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { parseArguments } from './arguments.mjs';
import { BACKENDS, PASSES, isBuilt, pageQuery } from './catalogue.mjs';
import { backendMismatch, pause, readInfo } from './navigateur.mjs';
import { startServer } from './servir.mjs';

function findFirefox() {
  const candidates = [
    process.env.FIREFOX,
    ...[process.env.ProgramFiles, process.env['ProgramFiles(x86)']].filter(Boolean).map((root) => join(root, 'Mozilla Firefox/firefox.exe')),
    '/Applications/Firefox.app/Contents/MacOS/firefox', '/usr/bin/firefox',
  ];
  const found = candidates.find((path) => path && existsSync(path));
  if (!found) throw new Error('Firefox introuvable : donner le chemin de l\'exécutable dans la variable FIREFOX');
  return found;
}

async function waitReady(page, timeout) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const { state, error } = await page.evaluate(() => ({ state: window.__bench?.state ?? null, error: window.__bench?.error ? String(window.__bench.error) : null }));
    if (error) throw new Error(error.split('\n')[0]);
    if (state && state !== 'loading') return;
    await pause(100);
  }
  throw new Error(`pas prête après ${timeout / 1000} s`);
}

async function main() {
  const { options } = parseArguments(process.argv.slice(2), { values: ['candidat', 'backend', 'scene', 'delai', 'captures'] });
  if (!options.candidat || !isBuilt(options.candidat)) throw new Error('il faut --candidat, et qu\'il soit construit');
  const kept = (list, text) => list.filter(({ id }) => !text || text.split(',').includes(id));
  const server = await startServer();
  let browser;
  let failures = 0;
  try {
    browser = await puppeteer.launch({ browser: 'firefox', executablePath: findFirefox(), headless: true, defaultViewport: { width: 1920, height: 1080 } });
    console.log(await browser.version());
    for (const pass of kept(PASSES, options.scene)) for (const backend of kept(BACKENDS, options.backend)) {
      const page = await browser.newPage();
      try {
        await page.goto(`${server.origin}/${options.candidat}/index.html?${pageQuery(pass, backend.id, { res: '1920x1080', mode: 'vue', compteur: '0' })}`);
        await waitReady(page, Number(options.delai ?? 120) * 1000);
        const mismatch = backendMismatch(backend.id, await readInfo(page));
        if (mismatch) throw new Error(mismatch);
        if (options.captures) {
          mkdirSync(options.captures, { recursive: true });
          writeFileSync(join(options.captures, `firefox-${options.candidat}-${pass.id}-${backend.id}.png`), await page.screenshot());
        }
        console.log(`${pass.name}, ${backend.name} : s'affiche`);
      } catch (error) {
        failures++;
        console.log(`${pass.name}, ${backend.name} : ÉCHEC, ${error.message}`);
      } finally {
        await page.close();
      }
    }
  } finally {
    await browser?.close();
    await server.close();
  }
  return failures ? 2 : 0;
}

main().then((code) => process.exit(code), (error) => { console.error(`ERREUR : ${error.message}`); process.exit(1); });
