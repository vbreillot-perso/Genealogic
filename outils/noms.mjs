// L'annuaire des noms de famille : qui porte chaque nom, sous quelles graphies, où et quand.
import { canonique, enfant, personne } from './arbre.mjs';
import { annees, cote, departements, sosas } from './pages.mjs';

const plat = t => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').toLowerCase();
const cle = f => plat(f).replace(/[^a-z]/g, '');

// Le nom de famille seul, sans doute de lecture ni surnom ; vide quand on ne connaît qu'un prénom.
export function famille(nom) {
  const m = nom.replace(/\s*\(.*?\)/g, '').replace(/,.*$/, '').replace(/[[\]?]/g, ' ').replace(/ (?:dite?|ou) .*$/, '').trim().split(/\s+/);
  if (m.length < 2) return '';
  let i = m.length - 1;
  while (i > 1 && /^(de|du|des|la|le|les|van|von|der|den)$/i.test(m[i - 1])) i--;
  if (i > 2 && /^saint$/i.test(m[i - 1]) && /^de$/i.test(m[i - 2])) i -= 2;
  return m.slice(i).join(' ');
}

// Nombre de lettres à changer pour passer d'un mot à l'autre.
export function ecart(a, b) {
  let v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const w = [i];
    for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1]));
    v = w;
  }
  return v[b.length];
}

// Les valeurs d'une liste, de la plus fréquente à la plus rare : [[valeur, nombre]].
const rang = l => {
  const c = new Map();
  for (const x of l) c.set(x, (c.get(x) || 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr'));
};

export function annuaire(arbre) {
  const DEP = Object.fromEntries(departements().map(d => [d.dep, d.nom]));
  const ou = x => (x?.lieu ? [x.lieu, x.pays && x.pays !== 'France' ? x.pays : DEP[x.dep] || x.dep || ''] : null);
  const lieu = p => ou(p.naissance) || ou(p.mariage) || (p.vivant ? null : ou(p.deces));
  // à défaut, le lieu du descendant le plus proche
  const herite = s => {
    for (let e = enfant(s); e > 1; e = enfant(e)) { const p = personne(arbre, e), l = p && lieu(p); if (l) return l; }
    return null;
  };

  const gens = sosas(arbre).filter(s => s > 1).map(s => {
    const p = arbre.personnes[s], f = famille(p.nom);
    return { s, nom: p.nom, f, k: cle(f), cote: cote(s), an: annees(p), l: lieu(p) };
  });

  // deux graphies proches de père en enfant (Picard, Piccard) sont un seul nom ; ailleurs, ce peut être deux familles
  const chef = new Map(), tete = k => { while (chef.has(k)) k = chef.get(k); return k; };
  for (const p of gens) {
    const pere = p.k && arbre.personnes[canonique(arbre, 2 * p.s)], k = pere ? cle(famille(pere.nom)) : '';
    if (!k || k[0] !== p.k[0] || ecart(k, p.k) > (Math.min(k.length, p.k.length) >= 5 ? 2 : 1)) continue;
    const a = tete(k), b = tete(p.k);
    if (a !== b) chef.set(a, b);
  }

  const groupes = new Map();
  for (const p of gens) if (p.k) { const t = tete(p.k); groupes.set(t, [...(groupes.get(t) || []), p]); }
  const noms = [...groupes.values()].map(l => {
    const graphies = rang(l.map(p => p.f)), nom = graphies[0][0];
    const sus = l.map(p => p.l).filter(Boolean), lx = sus.length ? sus : l.map(p => herite(p.s)).filter(Boolean);
    const ans = l.flatMap(p => [p.an.n, p.an.m, p.an.d]).filter(Boolean);
    return {
      nom, autres: [...new Map(graphies.slice(1).filter(([x]) => cle(x) !== cle(nom)).map(([x]) => [cle(x), x])).values()],
      suppose: !sus.length, deps: rang(lx.map(x => x[1]).filter(Boolean)), communes: rang(lx.map(x => x[0])),
      cotes: [...new Set(l.map(p => p.cote))].sort(), a0: ans.length ? Math.min(...ans) : null, a1: ans.length ? Math.max(...ans) : null,
      tri: plat(nom.replace(/^(?:de |d['’])/i, '')).replace(/[^a-z ]/g, ''),
      q: plat([...graphies.map(x => x[0]), ...lx.flat()].join(' | ')),
      gens: l.map(p => ({ s: p.s, nom: p.nom, an: p.an, l: p.l?.[0] || '' })),
    };
  }).sort((a, b) => a.tri.localeCompare(b.tri, 'fr'));
  return { total: gens.length, noms, sansNom: gens.filter(p => !p.k).map(p => ({ s: p.s, nom: p.nom })) };
}
