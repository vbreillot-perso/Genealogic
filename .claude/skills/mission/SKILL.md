---
name: mission
description: Prépare et lance une mission d'archives - choisit l'acte le plus utile à chercher, vérifie ce qui est déjà su, écrit la consigne (but, critère d'arrêt, registres), lance l'agent qui convient (archiviste, archiviste-etat-civil, remonteur), puis reporte et relance au rythme inscrit dans MISSIONS.md (une à la fois, ou en continu avec jusqu'à quatre agents). À utiliser quand l'utilisateur dit « lance une recherche », « cherche les parents de X », « continue l'arbre », « vérifie cette branche », « remonte la lignée X », « lance quatre agents », « mets en pause », « reprends les missions », « /mission ».
argument-hint: "[personne, Sosa ou question ; vide = la plus utile]"
---

# Lancer une mission

But : un agent part avec une consigne qui tient en dix lignes, sans refaire ce qui est fait, et revient avec un compte rendu que `/reporter` peut lire.

## 1. Choisir le but
Si l'utilisateur n'a rien précisé : la première ligne d'« À faire » dans `mes-donnees/MISSIONS.md` ; si la file est vide, `node outils/trous.mjs`. Prendre alors une case vide ou un lien faible proche de la personne de départ, dont l'enfant a une date et un lieu connus. À distance égale, préférer le lien faible dont la preuve relierait le plus d'ancêtres à la personne de départ : `trous` donne ce nombre, `node outils/etat.mjs` classe les cinq meilleurs, liens probables compris.

**« Vérifie cette branche »** : si la personne d'où part la branche n'est pas claire, la demander. Relever dans `arbre.json` ses ascendants dont le niveau n'est pas `sur`, du plus proche au plus ancien, et le dire en une ligne (« douze liens à vérifier »). Pour chacun, l'étape 2 : une pièce déjà gardée se relit sur l'image, et si elle nomme ce parent pour cet enfant, le lien se tranche comme dans `/reporter`, étapes 3 à 5, sans mission. Sinon, une mission par acte, dans cet ordre, au rythme de l'étape 6.

Écarter :
- toute personne vivante ou trop récente (règle de `REGLES.md`). Le parent manquant d'un vivant se demande à la famille ;
- un acte trop récent pour être en ligne (voir « En ligne » dans la recette ; souvent moins de 75 à 100 ans pour une naissance ou un mariage) : le demander à la famille, livret de famille d'abord, ou à la mairie ;
- une piste de la section « En sommeil », sauf indice nouveau.

## 2. Vérifier ce qu'on sait
`node outils/deja.mjs <nom> [sosa]` pour chaque personne visée, puis les comptes rendus cités et `mes-donnees/REGISTRES.md`. Si l'acte est déjà lu ou la pièce déjà rangée, il n'y a pas de mission : relire et reporter.

## 3. Choisir l'agent
| situation | agent |
|---|---|
| acte d'après 1800, commune et date connues | `archiviste-etat-civil` |
| registre paroissial, acte sans date, homonymes, branche à moissonner | `archiviste` |
| l'ancêtre le plus ancien d'une lignée | `remonteur` |

Une branche neuve commence par une **moisson**, tout au niveau `ama`, puis se vérifie acte par acte, du bas vers le haut :
- arbre en ligne : `archiviste`, avec l'adresse de l'arbre ou la branche à remplir dans la consigne ;
- fichier GEDCOM : pas d'agent. Le ranger dans `mes-donnees/`, le lire, écrire `mes-donnees/rapports/G1.md` avec un bloc ```faits au niveau `ama`, sans les personnes vivantes ni celles de moins de cent ans, puis `/reporter G1`.

## 4. Vérifier l'accès
Lire la recette du département dans `archives/`. Si le site demande une connexion ou l'acceptation d'une licence, le demander **maintenant** à l'utilisateur : il le fait lui-même dans son Chrome.

**Sans recette** : demander à l'utilisateur l'adresse du site des archives du département et s'il exige un compte ou une licence, puis écrire dans la consigne « Pas de recette : site <adresse> ».

Vérifier que Chrome répond (`tabs_context_mcp`). Sinon, ne pas lancer : demander à l'utilisateur de taper `/chrome`, ou de relancer avec `claude --chrome`. Pas d'extension, ou autre agent que Claude : voir `AGENTS.md`, « Le navigateur » (l'utilisateur ouvre la vue et enregistre l'image, vous la lisez).

## 5. Écrire la consigne
L'inscrire dans `mes-donnees/MISSIONS.md`, « En cours », sous un identifiant neuf (`M1`, `M2`…), puis la passer à l'agent :

```
Mission M12. Compte rendu : mes-donnees/rapports/M12.md
But : le mariage de <X> et <Y>, qui nommera les parents de <X> (Sosa n).
Arrêt : dès que l'acte est lu, ou après <registres et années> sans résultat.
Connu : <dates, lieux, conjoint, enfants, avec leur niveau>
Déjà lu : <registres et comptes rendus>
Où : <commune, département, années> ; recette archives/<dép>.md ; registres <lignes de REGISTRES.md>
Déjà fait par l'utilisateur dans son Chrome : <connexion ouverte, licence acceptée, ou rien>
Téléchargements : <dossier de Chrome, ~/Downloads par défaut>
```

Un but par mission, deux au plus dans un registre paroissial sans table. Les dates venues d'un arbre se donnent comme des fourchettes. Si Chrome demande où enregistrer chaque fichier, faire désactiver cette option avant de lancer.

## 6. Lancer
Quatre agents au plus dans le même Chrome, un seul par site où l'utilisateur a un compte. Le nombre d'agents actifs suit la ligne `Rythme :` en tête de `mes-donnees/MISSIONS.md` :

| `Rythme :` | ce que vous faites |
|---|---|
| `à demander`, ou ligne absente | poser la question **une seule fois** : une à la fois, ou en continu avec un à quatre agents ? Dire que chaque mission pèse sur le quota de l'abonnement et que quatre agents en pèsent quatre fois plus. Écrire la réponse sur cette ligne |
| `une à la fois` | un agent ; au retour, reporter, puis proposer la suivante |
| `continu, N agents` | garder N agents actifs, sans redemander (étape 7) |
| `pause` | ne rien lancer ; une mission demandée par l'utilisateur part seule, sans relancer la file |

L'utilisateur change de rythme quand il veut (« mets en pause », « reprends », « deux agents seulement ») : corriger la ligne aussitôt. À la pause, laisser finir les missions en cours et les reporter.

## 7. En continu
Au lancement, reprendre les étapes 1 à 5 jusqu'à avoir N missions en cours, et lancer les agents ensemble, en arrière-plan. Puis, **à chaque retour d'un agent**, sans attendre les autres :
1. `/reporter <id>`, un compte rendu à la fois : deux reports ne s'écrivent jamais en même temps dans `arbre.json` ;
2. compter les missions encore en cours et en relancer **autant qu'il en manque** pour revenir à N, pas une seule ;
3. dire en deux lignes ce qui est trouvé et ce qui est parti, sans demander « je lance ? ».

- Répartir les missions entre les lignées ; jamais deux agents sur le même acte ni sur le même registre.
- Une demande ponctuelle (« cherche aussi X », « mets un agent sur Y ») passe en tête de la file et ne l'arrête pas.
- Un agent arrêté par une page de contrôle du site : lancer la mission suivante, puis rouvrir l'adresse une seule fois quelques minutes plus tard. Si le registre s'affiche, relancer la mission ; sinon, elle attend l'utilisateur.
- Une mission arrêtée à son budget sans avoir épuisé ses registres n'est pas un échec : écrire sa suite dans « À faire », avec la vue où reprendre.
- Une mission qui attend l'utilisateur (connexion, licence, question sur un vivant) reste dans « À faire » avec la raison ; lui poser la question et lancer la suivante entre-temps.
- File vide : la remplir avec `node outils/trous.mjs` et les pistes des comptes rendus.
- Moins de N missions utiles : tourner avec moins d'agents plutôt que d'inventer des buts, et le dire.

**La file ne s'arrête que** si l'utilisateur demande une pause, s'il ne reste aucune piste hors sommeil, si Chrome ne répond plus, ou si un site affiche un avertissement (ce site seulement). Dire alors pourquoi elle s'arrête et ce qui la ferait repartir.

**À la reprise d'une session**, les agents de la précédente ne tournent plus : pour chaque mission « En cours », reporter son compte rendu s'il est complet, sinon la relancer avec ce qu'il contient déjà. Puis reprendre au rythme inscrit.

Si un agent a laissé des onglets ouverts, en donner la liste à l'utilisateur.
