// Adresse en trois cases (rue, code postal, ville), gardée dans le dossier en une seule ligne : « 12 rue des Lilas, 72000 Le Mans ».
// Le format du fichier .lmnp ne change pas ; un ancien dossier se découpe tout seul.
const net = (x) => String(x || '').replace(/\s+/g, ' ').trim();

export function decouperAdresse(ligne) {
  const t = net(ligne);
  // Le dernier groupe de 5 chiffres est le code postal ; après lui, la ville (jamais un autre numéro de rue).
  const m = /^(.*?)[\s,]*(?<!\d)(\d{5})(?!\d)[\s,]*([^\d]*(?:\d{1,2}(?:er|e|ème)?)?[^\d]*)$/.exec(t);
  if (!m) return { rue: t, cp: '', ville: '' };
  return { rue: m[1].replace(/[\s,]+$/, ''), cp: m[2], ville: m[3].trim() };
}
export function assemblerAdresse({ rue, cp, ville }) {
  const bas = [net(cp), net(ville)].filter(Boolean).join(' ');
  return [net(rue).replace(/[\s,]+$/, ''), bas].filter(Boolean).join(', ');
}
/** Code postal français : 5 chiffres. Vide : rien à dire. */
export const codePostalValide = (cp) => !net(cp) || /^\d{5}$/.test(net(cp).replace(/\s/g, ''));
