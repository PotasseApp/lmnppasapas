export async function lirePdf(f) { return { texte: '', etat: /pdf$/i.test(f.name) ? 'sans_texte' : 'pas_pdf', pages: 0 }; }
