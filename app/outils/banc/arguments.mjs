// Lecture des options de commande, sans dépendance.
/** Lit `--nom valeur` et `--drapeau` ; rend { options, positional }. */
export function parseArguments(argv, { values = [], flags = [] }) {
  const options = {};
  const positional = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith('--')) { positional.push(arg); continue; }
    const name = arg.slice(2);
    if (flags.includes(name)) options[name] = true;
    else if (values.includes(name)) {
      if (argv[i + 1] === undefined) throw new Error(`valeur manquante après --${name}`);
      options[name] = argv[++i];
    } else throw new Error(`option inconnue : --${name}`);
  }
  return { options, positional };
}
