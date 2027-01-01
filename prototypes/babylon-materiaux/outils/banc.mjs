// Ce que les deux outils partagent : serveur, navigateur sans fenêtre, ouverture d'une page d'essai.
import { backendMismatch, openBrowser, openScene, readInfo } from '../../commun/navigateur.mjs';
import { startServer } from '../../commun/servir.mjs';

export const ROUTES = ['noeuds', 'greffon', 'complet'];
export const BACKENDS = ['webgl2', 'webgpu'];

export const openServer = () => startServer();

export const address = (server, candidate, query) => `${server.origin}/${candidate}/index.html?${new URLSearchParams({ compteur: '0', ...query })}`;

/** Ouvre la page et vérifie le mode obtenu ; en cas d'échec, l'erreur porte la console de la page. */
export async function open(session, url) {
  session.log.length = 0;
  try {
    const { readyAt } = await openScene(session, url, { timeout: 90000 });
    const info = await readInfo(session.page), mismatch = backendMismatch(new URL(url).searchParams.get('backend'), info);
    if (mismatch) throw new Error(mismatch);
    const route = new URL(url).searchParams.get('voie');
    if (route && info.voie !== route) throw new Error(`voie demandée ${route}, obtenue ${info.voie}`);
    return { readyAt, info };
  } catch (error) {
    const text = session.log.filter(({ type }) => !['log', 'info'].includes(type)).map(({ type, text: t }) => `[${type}] ${t}`).join('\n');
    throw new Error(`${error.message}\n${text}`);
  }
}

export { openBrowser };
