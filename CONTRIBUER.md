# Modifier l'outil

- Node 20 ou plus, aucune dépendance pour les outils de l'arbre. Code en modules `.mjs`, messages et noms en français.
- **Pages** : `outils/site.mjs` et `outils/affiche.mjs` calculent, `outils/pages.mjs` porte ce qu'elles partagent, `gabarits/` la mise en page. Un gabarit ne contient aucun nom ni chiffre : tout vient d'`arbre.json` et de `config.json`, et un champ vide a un défaut ou un « à compléter ». Après un changement, regarder les deux pages sur `--exemple` et sur un arbre d'une seule personne.
- **README** : toute possibilité nouvelle ou retirée se reporte dans « Ce que vous obtenez », « Ce qu'on peut demander » ou « Limites ». Les images de `docs/` montrent la famille fictive, jamais un vrai arbre.
- Toute modification du format met à jour `FORMAT.md`, `outils/valider.mjs` et les tests (`npm test`).
- **Recettes** : une par département, selon `archives/README.md`.
- **Rien de personnel dans le dépôt** : pas de vrai nom de famille dans `exemple/` ni dans les tests, pas d'acte réel maquillé en exemple (changer le nom ne suffit pas : date, commune et vue doivent être inventées), pas d'identifiant d'arbre en ligne, pas de chemin de machine. Avant tout push, `npm run controle` cherche ce qui aurait échappé.
- **Ouvert à tous les agents** : une consigne propre à un fournisseur (nom d'outil, de modèle, de commande) reste dans `.claude/` ou dans une recette, avec son équivalent général dans `AGENTS.md`.

## État
- 2026-12-14 : socle (format `genealogic/1`, outils de l'arbre, famille fictive, `/demarrer`, `/reporter`).
- 2026-12-15 : site et affiche, agents, `/mission`, recettes de neuf départements. Documentation relue par un agent qui ne connaissait pas le projet.
- 2026-12-17 : recette des Landes et leçons de méthode (publications de mariage, décès déclarés par des voisins, preuve de filiation, budget en captures) ; chaîne de preuve et gain de chaque lien faible dans `etat` et `trous` ; contrôles de dates et doublons dans `valider` ; fil du nom, fond blanc, feuille de contrôle et épreuve A4 sur l'affiche ; plus d'alvéole en mer sur la carte.
- 2026-12-18 : rythme des missions inscrit dans `MISSIONS.md` (une à la fois, en continu avec un à quatre agents, ou pause) ; un décès seul ne prouve plus une filiation ; quatre palettes au choix pour l'affiche.
- 2026-12-28 : statistiques de territoire (communes, départements, distances entre époux, faits marquants), annuaire des noms (`outils/noms.mjs`, `gabarits/annuaire.html`), champ `anecdote` ; fenêtre « Famille » (`gabarits/site-famille.js`), fiche rangée (naissance, métier, lieu de vie, décès, famille, sources en bas), champ `residence`, constellation cadrée à côté du menu. README refait : ce qu'on obtient, la boucle de travail, ce qu'on peut demander, les limites, deux images.
- Essayé : un acte d'état civil de la Manche, de la recherche aux pages ; le 2026-12-18, cinq missions dans des registres paroissiaux (Manche, Mayenne, Sarthe), relancées à chaque retour puis mises en pause, par des agents généraux à qui l'on a donné le fichier du rôle. Pas encore essayés : `/mission` tapé par un utilisateur, la file en continu dans une session ouverte sur ce dépôt, `remonteur`, les autres recettes depuis ce dépôt, le parcours sur Mac, un agent d'un autre fournisseur.
