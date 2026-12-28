// Fenêtre « Famille » et lecture des fratries. Placé avant le script de la page, dont il lit les globales (P, F, pers, canon…) à l'appel seulement.
// Une entrée de fratrie est un texte libre, « Prénom (dates et précisions) » : on en tire le prénom, l'année de naissance et celle du décès.
(() => {
  const JOUR = /^(?:(?:jumeau|jumelle|demi-[a-zœ]+), )?(?:(?:née?|baptisée?) (?:le |en |vers )?)?(?:v\. |vers |≈ ?)*(?:(\d{1,2})\/)?(?:(\d{1,2})\/)?(1[4-9]\d\d|20\d\d)\b/;
  const cle = m => m ? { an: +m[3], mois: +(m[2] || m[1]) || 0, jour: m[2] ? +m[1] : 0 } : null;
  window.fratrie = p => (p && p.fr || []).map(({ t }) => {
    const [, nom, suite] = t.match(/^(.*?)(?=\s*(?:\(|,|×|†|\d|:|$))(.*)$/s);
    const detail = suite.trim().replace(/^[,:]\s*/, '').replace(/^\(([^()]*)\)/, '$1');
    const ne = cle(detail.match(JOUR)), fin = detail.match(/(?:†|inhumée?|décédée?|morte?) [^;)]*?(1[4-9]\d\d|20\d\d)/) || (ne && detail.match(/\d{4}[^,;]*?-\s*(?:v\. )?(?:\d{1,2}\/)?(?:\d{1,2}\/)?(1[4-9]\d\d|20\d\d)/));
    return { nom: nom.trim() || t, detail: /^\d{4}$/.test(detail) ? '' : detail, ne, mort: fin ? +fin[1] : null, demi: /demi-|utérin|consanguin|(premier|second|deuxième|autre) lit\b/.test(t) };
  });

  // négatif : a est né avant b ; 0 : on ne sait pas
  const avant = (a, b) => !a || !b ? 0 : a.an - b.an || (a.mois && b.mois ? a.mois - b.mois || (a.jour && b.jour ? a.jour - b.jour : 0) : 0);
  const trie = l => l.map((x, i) => [x, i]).sort(([a, i], [b, j]) => (a.ne ? 0 : 1) - (b.ne ? 0 : 1) || avant(a.ne, b.ne) || i - j).map(x => x[0]);
  const neDe = p => cle(String(p.ne?.[0] || '').match(JOUR)) || (p.an && p.an.n ? { an: p.an.n, mois: 0, jour: 0 } : null);
  const prenom = t => plat(t).split(/[ -]/)[0];

  // les ancêtres de l'arbre passent devant : la même personne écrite dans une liste ne s'affiche qu'une fois
  const reunit = (arbre, liste) => {
    const reste = [...liste];
    arbre.forEach(a => {
      const i = reste.findIndex(g => prenom(g.nom) === prenom(a.p.nom) && (!g.ne || !a.ne || Math.abs(g.ne.an - a.ne.an) < 2));
      if (i >= 0) reste.splice(i, 1);
    });
    return trie([...arbre, ...reste]);
  };
  const uniques = l => [...new Map(l.map(n => [canon(n), n])).values()].map(pers).filter(p => p && !p.vide).map(p => ({ p, ne: neDe(p) }));
  const parParent = {}; // Sosa canonique d'un parent -> Sosa de ses enfants dans l'arbre (plusieurs s'il y a un implexe)

  const annees = g => g.p ? ans(g.p) : g.ne && g.mort ? `${g.ne.an} – ${g.mort}` : g.ne ? String(g.ne.an) : g.mort ? `† ${g.mort}` : '';
  const carte = (g, marque) => g.p
    ? `<button class="noeud${marque ? ' ligne' : ''}" data-s="${g.p.s}"><small>${esc(marque || 'aussi ancêtre')}</small><b>${esc(g.p.nom)}</b><span>${esc(annees(g))}</span></button>`
    : `<button class="noeud pers" aria-expanded="false"${g.detail ? '' : ' disabled'}>${g.demi ? '<small>demi-frère ou demi-sœur</small>' : ''}<b>${esc(g.nom)}</b><span>${esc(annees(g))}</span>${g.detail ? `<em>${esc(g.detail)}</em>` : ''}</button>`;
  const pile = (titre, l) => l.length ? `<h4>${titre} <i>${l.length}</i></h4>${l.map(g => carte(g)).join('')}` : '';

  let boite, ouverte = false;
  const cree = () => {
    for (const k in P) if (+k > 1 && !P[k].vide) (parParent[canon(+k)] ||= []).push(+k >> 1);
    boite = document.createElement('section');
    boite.className = 'famille'; boite.hidden = true; boite.setAttribute('role', 'dialog'); boite.setAttribute('aria-label', 'Famille');
    document.getElementById('scene').append(boite);
    addEventListener('resize', () => ouverte && traits());
  };

  const traits = () => {
    const plan = boite.querySelector('.plan'), o = plan.getBoundingClientRect(), l = [];
    const r = e => { const b = e.getBoundingClientRect(); return { x: b.left - o.left, y: b.top - o.top, d: b.right - o.left, b: b.bottom - o.top, cx: (b.left + b.right) / 2 - o.left, cy: (b.top + b.bottom) / 2 - o.top }; };
    const t = d => l.push(`<path d="${d}"/>`), tous = s => [...plan.querySelectorAll(s)].map(r);
    const union = (a, b, c) => { const y = (Math.max(a.b, b.b) + c.y) / 2; t(`M${a.cx} ${a.b}V${y}H${b.cx}V${b.b}`); t(`M${(a.cx + b.cx) / 2} ${y}H${c.cx}V${c.y}`); return y; };
    const gp = tous('.gp > *'), pa = tous('.pa > *'), couple = tous('.couple > *'), en = tous('.en .noeud'), moi = couple[0];
    if (gp.length) { union(gp[0], gp[1], pa[0]); union(gp[2], gp[3], pa[1]); }
    const y = union(pa[0], pa[1], moi);
    if (innerWidth > 900) plan.querySelectorAll('.cote').forEach(c => {
      const ns = [...c.querySelectorAll('.noeud')].map(r); if (!ns.length) return;
      const k = r(c), gauche = k.cx < moi.cx, x = gauche ? k.d + 10 : k.x - 10;
      t(`M${moi.cx} ${y}H${x}V${ns[ns.length - 1].cy}`);
      ns.forEach(e => t(`M${x} ${e.cy}H${gauche ? e.d : e.x}`));
    });
    if (couple[1]) t(`M${moi.d} ${moi.cy}H${couple[1].x}`);
    if (en.length) {
      const x = couple[1] ? (moi.d + couple[1].x) / 2 : moi.cx, haut = Math.min(...en.map(e => e.y)), rang = en.filter(e => e.y < haut + 2);
      t(`M${x} ${couple[1] ? moi.cy : moi.b}V${haut - 14}`);
      t(`M${Math.min(x, rang[0].cx)} ${haut - 14}H${Math.max(x, rang[rang.length - 1].cx)}`);
      rang.forEach(e => t(`M${e.cx} ${haut - 14}V${e.y}`));
    }
    plan.querySelector('svg').innerHTML = l.join('');
  };

  const dessineFamille = () => {
    const p = P[F], c = canon(F), moi = neDe(p), pere = pers(2 * F), mere = pers(2 * F + 1), conj = F > 1 ? pers(F ^ 1) : null;
    const parent = pere && !pere.vide ? 2 * F : 2 * F + 1;
    const freres = reunit(uniques((parParent[canon(parent)] || []).filter(n => canon(n) !== c)), fratrie(p));
    const aines = [], cadets = [], flou = [];
    freres.forEach(g => { const s = avant(g.ne, moi); (s < 0 ? aines : s > 0 ? cadets : flou).push(g); });
    const flouAGauche = aines.length <= cadets.length, titreFlou = aines.length || cadets.length ? 'Rang inconnu' : 'Frères et sœurs';
    const enfants = F > 1 ? reunit(uniques([F >> 1, ...(parParent[c] || [])]), fratrie(pers(F >> 1))) : [];
    const n = freres.length, rang = !n ? 'aucun frère ni sœur connu'
      : flou.length || freres.some(g => g.demi) ? `${n} ${n > 1 ? 'frères et sœurs connus' : 'frère ou sœur connu'}`
        : `${aines.length ? aines.length + 1 + 'e' : F === 1 ? 'premier-né' : 'aîné' + (F % 2 ? 'e' : '')} de ${n + 1} enfants connus`;
    boite.innerHTML = `<header><p><b>Famille de ${esc(p.nom)}</b><span>${esc([ans(p), rang, enfants.length ? `${enfants.length} enfant${enfants.length > 1 ? 's connus' : ' connu'}` : ''].filter(Boolean).join(' · '))}</span></p><button>fermer ✕</button></header>
      <div class="plan"><svg aria-hidden="true"></svg>
      ${pere || mere ? `<div class="gp">${[0, 1, 2, 3].map(i => noeud(pers(4 * F + i), i % 2 ? 'grand-mère' : 'grand-père')).join('')}</div>` : ''}
      <div class="pa">${noeud(pere, 'père')}${noeud(mere, 'mère')}</div>
      <div class="mi"><div class="cote g">${pile('Aînés', aines)}${flouAGauche ? pile(titreFlou, flou) : ''}</div>
      <div class="couple${F > 1 ? '' : ' seul'}">${noeud(p, role(F), 1)}${F > 1 ? noeud(conj, 'avec') : ''}</div>
      <div class="cote d">${pile('Cadets', cadets)}${flouAGauche ? '' : pile(titreFlou, flou)}</div>
      ${enfants.length ? `<div class="en">${enfants.map(g => carte(g, g.p ? (canon(g.p.s) === canon(F >> 1) ? `vers ${D.prenom}` : 'aussi ancêtre') : '')).join('')}</div>` : ''}</div></div>`;
    boite.querySelector('header button').onclick = () => Famille.ferme();
    boite.querySelectorAll('button[data-s]').forEach(b => b.onclick = () => suivre(+b.dataset.s));
    boite.querySelectorAll('.pers').forEach(b => b.onclick = () => { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); traits(); });
    boite.scrollTop = 0;
    traits();
  };

  window.Famille = {
    bouton: () => `<button class="voirFamille" aria-pressed="${ouverte}">${ouverte ? 'Fermer la famille' : 'Voir la famille'}</button>`,
    maj() {
      if (!boite) cree();
      const b = document.querySelector('.voirFamille');
      if (b) b.onclick = () => ouverte ? Famille.ferme() : Famille.ouvre();
      if (ouverte) P[F].vide ? Famille.ferme() : dessineFamille();
    },
    ouvre() { ouverte = true; boite.hidden = false; montreFiche(); },
    ferme() { ouverte = false; boite.hidden = true; montreFiche(); },
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ouverte && !document.querySelector('.visionneuse.ouverte, .stats.ouverte') && e.target.id !== 'q') Famille.ferme(); });
})();
