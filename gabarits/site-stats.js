// Fenêtre « Statistiques » et mise en valeur d'une lignée depuis la légende du site.
// S'appuie sur les globales du script de la page (P, tous, XY, gen, decoupe, esc, W, H, cible…) et sur window.viserLignee de l'onglet Territoires.
(() => {
  const NOMS = Object.fromEntries(D.lignees.map(l => [l.s, l.nom])), VAR = Object.fromEntries(D.lignees.map(l => [l.s, '--l' + l.s]));

  // --- légende : un clic met une lignée en valeur, estompe les autres et cadre sur elle ; second clic = retour ---
  const boutons = document.querySelectorAll('.legende button[data-l]');
  const viserCiel = lg => {
    if (!lg) { cible = { k: kFit(), x: 0, y: 0 }; return; }
    const pts = tous.filter(p => p.cote === lg).map(p => XY[p.s]).concat([XY[1]]);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    cible = { k: Math.min((W - 200) / Math.max(x1 - x0, 200), (H - 220) / Math.max(y1 - y0, 200), 6), x: -(x0 + x1) / 2, y: -(y0 + y1) / 2 };
  };
  const choisir = lg => {
    window.LIGNEE = window.LIGNEE === lg ? null : lg;
    boutons.forEach(b => b.setAttribute('aria-pressed', b.dataset.l === window.LIGNEE));
    if (window.ONGLET === 'carte') window.viserLignee(window.LIGNEE); else viserCiel(window.LIGNEE);
  };
  boutons.forEach(b => b.onclick = () => choisir(b.dataset.l));

  // --- statistiques ---
  const pct = (n, t) => t ? Math.round(n / t * 100) : 0;
  const barres = (lignes, total, coul) => lignes.map(([nom, n]) =>
    `<div class="barre"><span>${esc(nom)}</span><i><b style="width:${Math.max(2, n / lignes[0][1] * 100)}%;background:${coul}"></b></i><em>${n} · ${pct(n, total)} %</em></div>`).join('');
  const compte = l => { const c = {}; l.forEach(x => c[x] = (c[x] || 0) + 1); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
  const moyenne = l => l.length ? (l.reduce((s, x) => s + x, 0) / l.length) : 0;
  const an1 = x => x.toFixed(1).replace('.', ',');

  // --- territoire : distances à vol d'oiseau entre centres de communes ---
  const RAD = Math.PI / 180;
  const ecart = ([x, y], [u, v]) => 12742 * Math.asin(Math.sqrt(Math.sin((v - y) * RAD / 2) ** 2 + Math.cos(y * RAD) * Math.cos(v * RAD) * Math.sin((u - x) * RAD / 2) ** 2));
  const km = (a, b) => ecart(D.LIEUX[a].xy, D.LIEUX[b].xy);
  const median = l => { const t = l.slice().sort((a, b) => a - b), m = t.length >> 1; return t.length % 2 ? t[m] : (t[m - 1] + t[m]) / 2; };
  const lienP = p => `<button class="lienP" data-s="${p.s}">${esc(p.nom)}</button>`;
  const nomL = l => esc(D.LIEUX[l].nom), lienL = l => window.surCarte(l) ? `<button class="lienL" data-lieu="${esc(l)}">${nomL(l)}</button>` : nomL(l);
  const terr = l => D.LIEUX[l].pays || D.LIEUX[l].dep, entre = l => terr(l) ? ` (${esc(terr(l))})` : '';
  const annee = (p, avant) => !p.an.n ? '' : avant ? avant + p.an.n : ` (${p.an.n})`;   // une naissance peut être située sans être datée
  function territoire(gens, coul) {
    const nes = gens.filter(p => p.l);
    if (nes.length < 2) return '';
    const communes = compte(nes.map(p => p.l)), deps = compte(nes.map(p => terr(p.l)).filter(Boolean));
    const pays = [...new Set(nes.map(p => D.LIEUX[p.l].pays).filter(Boolean))], nDeps = deps.length - pays.length;
    const liens = nes.map(p => ({ p, e: P[p.s >> 1] })).filter(x => x.e && x.e.l).map(x => ({ ...x, d: km(x.p.l, x.e.l) }));
    const couples = nes.filter(p => p.s % 2 === 0 && P[p.s + 1] && P[p.s + 1].l).map(p => ({ p, f: P[p.s + 1], d: km(p.l, P[p.s + 1].l) }));
    const meme = l => l.filter(x => x.p.l === (x.e || x.f).l).length;
    const tranches = ['même commune', 'moins de 5 km', '5 à 10 km', '10 à 25 km', '25 km et plus'].map(t => [t, 0]);
    couples.forEach(x => tranches[x.p.l === x.f.l ? 0 : x.d < 5 ? 1 : x.d < 10 ? 2 : x.d < 25 ? 3 : 4][1]++);
    const maxT = Math.max(...tranches.map(t => t[1]));
    const parS = [14, 15, 16, 17, 18, 19, 20].map(s => [s, liens.filter(x => x.e.an && Math.floor(x.e.an.n / 100) === s)]).filter(x => x[1].length >= 3);
    // faits marquants
    const faits = [], plus = l => l.slice().sort((a, b) => b.d - a.d)[0], g = k => Math.round(k).toLocaleString('fr-FR');
    const bout = (i, sens) => nes.slice().sort((a, b) => sens * (D.LIEUX[b.l].xy[i] - D.LIEUX[a.l].xy[i]) || a.s - b.s)[0];
    const centre = [0, 1].map(i => median(nes.map(p => D.LIEUX[p.l].xy[i])));
    const coeur = communes.map(([l]) => [l, ecart(D.LIEUX[l].xy, centre)]).sort((a, b) => a[1] - b[1])[0][0];
    faits.push(['Le cœur', `${lienL(coeur)}${entre(coeur)} : la commune la plus proche du point médian des naissances.`]);
    const duree = communes.map(([l]) => { const a = nes.filter(p => p.l === l && p.an.n).map(p => p.an.n); return { l, n: a.length, a0: Math.min(...a), a1: Math.max(...a) }; }).filter(x => x.n > 1 && x.a1 > x.a0).sort((a, b) => (b.a1 - b.a0) - (a.a1 - a.a0))[0];
    if (duree) faits.push(['La plus fidèle', `${lienL(duree.l)} : ${duree.n} naissances entre ${duree.a0} et ${duree.a1}, sur ${duree.a1 - duree.a0} ans.`]);
    const suite = nes.map(p => { let n = p.s, k = 1; while (P[n >> 1] && P[n >> 1].l === p.l) { n >>= 1; k++; } return { p, k, b: P[n] }; }).sort((a, b) => b.k - a.k)[0];
    if (suite.k > 2) faits.push(['Sans bouger', `${suite.k} générations de suite nées dans la même commune, ${lienL(suite.p.l)}, de ${lienP(suite.p)}${annee(suite.p)} à ${lienP(suite.b)}${annee(suite.b)}.`]);
    const c = couples.length && plus(couples);
    if (c && c.d >= 1) faits.push(['Couple le plus éloigné', `${lienP(c.p)} (${lienL(c.p.l)}) et ${lienP(c.f)} (${lienL(c.f.l)}), nés à ${g(c.d)} km l'un de l'autre.`]);
    const v = liens.length && plus(liens);
    if (v && v.d >= 1) faits.push(['Plus grand écart entre deux générations', `${g(v.d)} km : ${lienP(v.p)} (${lienL(v.p.l)}${annee(v.p, ', ')}) et son enfant ${lienP(v.e)} (${lienL(v.e.l)}${annee(v.e, ', ')}).`]);
    faits.push(['Aux quatre coins', [['au nord', 1, 1], ['au sud', 1, -1], ['à l\'ouest', 0, -1], ['à l\'est', 0, 1]].map(([t, i, s]) => { const p = bout(i, s); return `${t}, ${lienL(p.l)}${entre(p.l)}`; }).join(' ; ') + '.']);
    if (!lg) {
      const part = communes.map(([l]) => [l, [...new Set(nes.filter(p => p.l === l).map(p => p.cote))].filter(x => NOMS[x])]).filter(x => x[1].length > 1);
      if (part.length) faits.push(['Là où les lignées se croisent', part.slice(0, 8).map(([l, q]) => `${lienL(l)} (${q.map(x => esc(NOMS[x])).join(' et ')})`).join(' ; ') + '.']);
    }
    const ligneL = ([l, n]) => `<div class="barre"><span>${lienL(l)}</span><i><b style="width:${Math.max(2, n / communes[0][1] * 100)}%;background:${coul}"></b></i><em>${n} · ${pct(n, nes.length)} %</em></div>`;
    return `
      <h3>Territoire</h3>
      <p class="rien">${nes.length.toLocaleString('fr-FR')} ancêtres ont un lieu de naissance connu. Distances à vol d'oiseau entre les communes. Un clic sur une commune l'ouvre sur la carte, qui ne montre que les naissances datées.</p>
      <div class="tuiles">
        <div><b>${communes.length}</b><span>commune${communes.length > 1 ? 's' : ''} de naissance</span></div>
        <div><b>${nDeps}</b><span>département${nDeps > 1 ? 's' : ''}${pays.length ? `, et hors de France : ${esc(pays.join(', '))}` : ''}</span></div>
        <div><b>${liens.length ? pct(meme(liens), liens.length) + ' %' : '–'}</b><span>des enfants nés dans la même commune que leur parent</span></div>
        <div><b>${couples.length ? an1(median(couples.map(x => x.d))) : '–'}</b><span>km entre les naissances de deux époux (médiane)</span></div>
      </div>
      <div class="deux"><div><p class="rien">Communes de naissance</p>${communes.slice(0, 8).map(ligneL).join('')}</div><div><p class="rien">Départements</p>${barres(deps.slice(0, 8), nes.length, coul)}</div></div>
      <div class="deux">${couples.length ? `<div><p class="rien">Distance entre les naissances des époux (${couples.length} couples)</p>${tranches.map(([t, n]) => `<div class="barre"><span>${t}</span><i><b style="width:${n / maxT * 100}%;background:${coul}"></b></i><em>${n} · ${pct(n, couples.length)} %</em></div>`).join('')}</div>` : ''}
      ${parS.length ? `<div><p class="rien">Enfants nés dans la commune de leur parent</p>${parS.map(([s, l]) => `<div class="barre"><span>nés au ${s + 1}e siècle</span><i><b style="width:${pct(meme(l), l.length)}%;background:${coul}"></b></i><em>${pct(meme(l), l.length)} % · ${l.length}</em></div>`).join('')}</div>` : ''}</div>
      <dl class="faits">${faits.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl>`;
  }

  const fenetre = document.getElementById('stats'), corps = document.getElementById('statsCorps');
  let lg = null;
  function rendre() {
    const coul = lg ? `var(${VAR[lg]})` : 'var(--fil)';
    const gens = tous.filter(p => p.s > 1 && !p.vide && (!lg || p.cote === lg));
    const prouves = gens.filter(p => p.st === 'sur').length;
    // métiers
    const avecMetier = gens.filter(p => p.fam);
    const metiers = avecMetier.map(p => p.met1);
    const cats = compte(avecMetier.map(p => p.fam));
    // prénoms
    const prenom = p => decoupe(p.nom).prenom.split(/[ -]/)[0];
    const hommes = gens.filter(p => p.s % 2 === 0), femmes = gens.filter(p => p.s % 2 === 1);
    const ph = compte(hommes.map(prenom)), pf = compte(femmes.map(prenom));
    // âges au décès
    const ages = gens.filter(p => p.an && p.an.n && p.an.d && !p.an.vivant).map(p => ({ p, a: p.an.d - p.an.n })).filter(x => x.a >= 15 && x.a <= 105);
    const tri = ages.map(x => x.a).sort((a, b) => a - b), mediane = tri.length ? tri[tri.length >> 1] : 0;
    const doyen = ages.slice().sort((a, b) => b.a - a.a)[0];
    const siecles = [14, 15, 16, 17, 18, 19, 20].map(s => [s, ages.filter(x => Math.floor(x.p.an.n / 100) === s).map(x => x.a)]).filter(x => x[1].length >= 3);
    // âge des parents à la naissance de l'enfant par qui passe la lignée (années seules ; hors bornes = erreur de saisie d'un arbre)
    const parents = gens.map(p => ({ p, e: P[p.s >> 1] })).filter(x => x.p.an && x.p.an.n && x.e && x.e.an && x.e.an.n)
      .map(x => ({ ...x, a: x.e.an.n - x.p.an.n })).filter(x => x.a >= 14 && x.a <= (x.p.s % 2 ? 50 : 75));
    const agesPeres = parents.filter(x => x.p.s % 2 === 0).map(x => x.a), agesMeres = parents.filter(x => x.p.s % 2 === 1).map(x => x.a);
    const parSiecle = [14, 15, 16, 17, 18, 19, 20].map(s => [s, parents.filter(x => Math.floor(x.e.an.n / 100) === s).map(x => x.a)]).filter(x => x[1].length >= 3);
    corps.innerHTML = `
      <div class="puces"><button data-l="" aria-pressed="${!lg}">Toutes les lignées</button>${Object.keys(NOMS).map(k => `<button data-l="${k}" aria-pressed="${lg === k}" style="--c:var(${VAR[k]})">${esc(NOMS[k])}</button>`).join('')}</div>
      <div class="tuiles">
        <div><b>${gens.length.toLocaleString('fr-FR')}</b><span>ancêtres retrouvés</span></div>
        <div><b>${pct(prouves, gens.length)} %</b><span>liens prouvés sur pièce</span></div>
        <div><b>${tri.length ? an1(moyenne(tri)) : '–'}</b><span>ans, âge moyen au décès</span></div>
        <div><b>${ph.length + pf.length}</b><span>prénoms différents</span></div>
      </div>
      ${territoire(gens, coul)}
      <h3>Métiers</h3>
      <p class="rien">${avecMetier.length} ancêtres ont un métier connu, soit ${pct(avecMetier.length, gens.length)} % ; les pourcentages ci-dessous portent sur eux. Premier métier cité pour chacun.</p>
      ${avecMetier.length ? `<div class="deux"><div>${barres(cats, metiers.length, coul)}</div><div>${barres(compte(metiers).slice(0, 8), metiers.length, coul)}</div></div>` : ''}
      <h3>Prénoms</h3>
      <p class="rien">Premier prénom de chaque ancêtre : ${hommes.length} hommes, ${femmes.length} femmes.</p>
      <div class="deux"><div>${barres(ph.slice(0, 8), hommes.length, coul)}</div><div>${barres(pf.slice(0, 8), femmes.length, coul)}</div></div>
      <h3>Âge au décès</h3>
      <p class="rien">Sur ${tri.length} ancêtres dont la naissance et le décès sont connus. Tous ont eu des enfants : aucun n'est mort en bas âge, donc ce n'est pas une espérance de vie.</p>
      ${tri.length ? `<div class="tuiles">
        <div><b>${an1(moyenne(tri))}</b><span>ans en moyenne</span></div>
        <div><b>${mediane}</b><span>ans, âge médian</span></div>
        <div><b>${an1(moyenne(ages.filter(x => x.p.s % 2 === 0).map(x => x.a)))}</b><span>ans pour les hommes</span></div>
        <div><b>${an1(moyenne(ages.filter(x => x.p.s % 2 === 1).map(x => x.a)))}</b><span>ans pour les femmes</span></div>
      </div>
      <div class="deux"><div>${siecles.map(([s, l]) => `<div class="barre"><span>nés au ${s + 1}e siècle</span><i><b style="width:${moyenne(l)}%;background:${coul}"></b></i><em>${an1(moyenne(l))} ans · ${l.length}</em></div>`).join('')}</div>
      <div><p class="rien">Plus grand âge atteint : <button class="lienP" data-s="${doyen.p.s}">${esc(doyen.p.nom)}</button>, ${doyen.a} ans (${doyen.p.an.n} – ${doyen.p.an.d}).</p></div></div>` : ''}
      <h3>Âge des parents à la naissance</h3>
      <p class="rien">Âge de chaque ancêtre à la naissance de son enfant qui mène à ${esc(D.prenom)}, sur ${parents.length} liens où les deux années de naissance sont connues. Cet enfant n'est pas toujours l'aîné : ce n'est pas l'âge au premier enfant.</p>
      ${parents.length ? `<div class="tuiles">
        <div><b>${an1(moyenne(parents.map(x => x.a)))}</b><span>ans en moyenne</span></div>
        <div><b>${parents.map(x => x.a).sort((a, b) => a - b)[parents.length >> 1]}</b><span>ans, âge médian</span></div>
        <div><b>${agesPeres.length ? an1(moyenne(agesPeres)) : '–'}</b><span>ans pour les pères</span></div>
        <div><b>${agesMeres.length ? an1(moyenne(agesMeres)) : '–'}</b><span>ans pour les mères</span></div>
      </div>
      <div class="deux"><div>${parSiecle.map(([s, l]) => `<div class="barre"><span>enfant né au ${s + 1}e siècle</span><i><b style="width:${moyenne(l) / 50 * 100}%;background:${coul}"></b></i><em>${an1(moyenne(l))} ans · ${l.length}</em></div>`).join('')}</div><div></div></div>` : ''}`;
    corps.querySelectorAll('.puces button').forEach(b => b.onclick = () => { lg = b.dataset.l || null; rendre(); });
    corps.querySelectorAll('.lienP').forEach(b => b.onclick = () => { fermer(); suivre(+b.dataset.s); });
    corps.querySelectorAll('.lienL').forEach(b => b.onclick = () => { fermer(); window.voirLieu(b.dataset.lieu); });
  }
  const fermer = () => fenetre.classList.remove('ouverte');
  document.getElementById('statsBtn').onclick = () => { lg = window.LIGNEE || null; rendre(); fenetre.classList.add('ouverte'); };
  document.getElementById('statsFerme').onclick = fermer;
  fenetre.addEventListener('click', e => { if (e.target === fenetre) fermer(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
})();
