# Genealogic

Remonter son ascendance **sur pièces**, avec un agent IA : il lit les archives en ligne dans votre navigateur, tient l'arbre et note pour chaque lien ce qui le prouve. L'arbre devient ensuite un **site** à explorer et une **affiche** à encadrer.

![Le site : la constellation des ancêtres, et la fiche de la personne choisie](docs/constellation.png)

*Toutes les images montrent la famille inventée du dossier `exemple/`.*

> **Vous êtes un agent IA ?** Lisez [CLAUDE.md](CLAUDE.md), puis [AGENTS.md](AGENTS.md) si vous n'êtes pas Claude Code. Ce README dit à votre utilisateur ce qu'il peut attendre de vous.

**Sommaire** : [Ce que vous obtenez](#ce-que-vous-obtenez) · [Comment ça marche](#comment-ça-marche) · [Ce qu'il faut](#ce-quil-faut) · [Commencer](#commencer) · [Ce qu'on peut demander](#ce-quon-peut-demander) · [Sans agent](#sans-agent) · [Limites](#limites) · [Faire imprimer](#faire-imprimer) · [Vos données](#vos-données) · [Où est quoi](#où-est-quoi)

## Ce que vous obtenez

**Un site**, qui s'ouvre d'un double-clic, sans serveur ni connexion :
- **Constellation** : tous les ancêtres autour de la personne de départ, en quatre lignées de couleur. Un clic trace le fil jusqu'à elle.
- **Fiche** : naissance, métier, lieux de vie, décès, anecdote, images des actes, sources. Le niveau de preuve est affiché.
- **Famille** : grands-parents, parents, conjoint, frères et sœurs, enfants, autour de n'importe quel ancêtre.
- **Territoires** : la carte des naissances, avec un curseur d'année.
- **Statistiques** : métiers, prénoms, âge au décès, communes, distance entre les époux, filtrables par lignée.
- **Annuaire des noms** : qui porte chaque nom de famille, où et quand.

**Une affiche** en 50 × 70 cm (ou un autre format) : éventail de huit générations, carte des naissances, deux chiffres et un ancêtre raconté. Quatre palettes, PDF prêt pour l'imprimeur.

<img src="docs/affiche.png" alt="L'affiche : éventail des ancêtres et carte des naissances" width="520">

**Un dossier de preuves** : pour chaque acte qui compte, son image, sa transcription et sa cote ; et le journal de ce qui a été cherché, même sans résultat. Si une image n'a pas pu être enregistrée, c'est signalé.

## Comment ça marche

Tout tient dans un dossier de votre ordinateur, `mes-donnees/`. Le cœur en est un fichier texte, `arbre.json`. Le travail est une boucle :

1. **Repérer.** L'outil liste les cases vides et les liens faibles, et dit lesquels rapporteraient le plus.
2. **Chercher.** L'agent reçoit une **mission** : un acte à trouver, un critère d'arrêt. Il ouvre le registre dans votre Chrome, lit l'acte, garde son image et écrit un compte rendu.
3. **Trancher.** Le compte rendu est d'abord comparé à l'arbre sans rien écrire. Vous voyez ce qui changerait et décidez de ce qui est prouvé. Si vous avez choisi les recherches en continu, l'agent tranche selon les mêmes règles et vous présente ses décisions ensuite.
4. **Reporter.** L'arbre est mis à jour ; la version d'avant reste dans `mes-donnees/sauvegardes/`, pour revenir en arrière. Le site et l'affiche se refont à partir de lui.

L'agent sait chercher dans les registres paroissiaux, l'état civil, les tables décennales, les recensements et les registres matricules, et se servir des arbres en ligne pour savoir où regarder.

**Chaque lien entre un enfant et son parent porte un niveau de preuve** :

| Niveau | Ce qu'il veut dire |
|---|---|
| sûr | un acte lu nomme ce parent pour cet enfant |
| probable | des indices concordants, sans acte direct |
| déduit | tiré d'un autre acte ou d'un raisonnement, à vérifier |
| arbre amateur | vu seulement dans un arbre en ligne ou un fichier GEDCOM |
| dit par la famille | donné par vous, pour les personnes récentes |

Un arbre en ligne sert donc à **trouver** l'acte, jamais à le remplacer.

## Ce qu'il faut

| Pour… | Il faut |
|---|---|
| voir l'exemple, fabriquer le site et l'affiche d'un arbre rempli à la main | [Node.js](https://nodejs.org), version 20 ou plus |
| obtenir l'affiche en PDF | en plus, Chrome ou Edge ; sinon, l'ouvrir dans un autre navigateur et l'imprimer en PDF |
| faire tenir l'arbre par un agent | en plus, un agent IA qui travaille dans un dossier de votre ordinateur |
| lui faire lire les archives | en plus, un navigateur qu'il peut piloter |

Genealogic est gratuit ; l'agent dépend de son fournisseur :
- **Claude** : le chemin décrit ici, celui avec lequel l'outil a été fait. [Claude Code](https://claude.com/claude-code) demande un abonnement (l'offre gratuite n'y donne pas accès) ; sa page dit comment l'installer et combien il coûte. Pour lire les archives, ajouter Google Chrome et l'extension [Claude in Chrome](https://claude.com/chrome), connectée au même compte.
- **Un autre agent** : voir [AGENTS.md](AGENTS.md). La méthode n'a rien de propre à Claude, mais ce chemin n'a pas encore été essayé : vos retours sont bienvenus. Sans navigateur piloté, l'agent vous dit quelle page ouvrir et lit l'image que vous enregistrez.

## Commencer
1. **Télécharger ce dépôt** : bouton vert « Code », « Download ZIP », puis décompresser (ou le cloner avec git).
2. **Ouvrir un terminal dans ce dossier.** Windows : clic droit dans le dossier, « Ouvrir dans le terminal ». Mac : clic droit sur le dossier, « Services », « Nouveau terminal au dossier ».
3. **Voir avant de s'engager** : `node outils/site.mjs --exemple`, puis ouvrir `exemple/site/index.html`. Si la commande est inconnue, Node.js n'est pas installé, ou le terminal était ouvert avant son installation.
4. **Ouvrir son arbre** : Claude Code et l'extension installés, taper `claude --chrome`, puis `/demarrer`. L'agent demande ce que la famille sait déjà et produit les premières pages, où les cases vides sont marquées « à compléter ». Autre agent : l'ouvrir dans ce dossier et lui dire « lis AGENTS.md, puis fais /demarrer ».
5. **Chercher un acte** : taper `/mission`.
6. **Le faire entrer dans l'arbre** : taper `/reporter`.

**Ce qui reste à votre charge** : vous connecter aux sites qui demandent un compte, accepter leurs licences, passer leurs contrôles anti-robot. L'agent ne saisit aucun mot de passe et n'accepte rien à votre place.

L'agent demande l'autorisation de lancer des commandes `node outils/…` et d'agir sur le site des archives : c'est normal. Avec Claude Code, si le navigateur ne répond pas, taper `/chrome`.

**Combien de temps ?** Une mission dure de cinq minutes, pour un acte daté, à une heure environ pour un registre ancien, davantage pour remonter toute une lignée, et pèse sur le quota de l'abonnement. Commencez par une seule.

## Ce qu'on peut demander

Les trois commandes suffisent, mais une phrase ordinaire marche aussi.

| Vous dites | Ce qui se passe |
|---|---|
| « Je veux faire mon arbre », `/demarrer` | création de l'arbre avec ce que la famille sait, réglage des quatre lignées, premières pages |
| « J'ai un fichier GEDCOM », « voici mon arbre en ligne » | après `/demarrer`. Poser le fichier dans `mes-donnees/`, ou donner l'adresse de l'arbre. Tout entre au niveau « arbre amateur », sauf les vivants et les personnes de moins de cent ans, puis se vérifie acte par acte |
| « Où en est-on ? », « que manque-t-il ? » | bilan par génération, cases vides, liens à prouver d'abord |
| « Cherche les parents de X », `/mission` | une recherche précise ; sans nom, l'agent propose la plus utile |
| « Vérifie la branche de X » | chaque lien qui n'est pas « sûr » est repris, du plus proche au plus ancien : relire l'acte déjà gardé, sinon aller le chercher |
| « Jusqu'où peut-on remonter ? » | une seule question : l'ancêtre le plus ancien qu'une chaîne d'actes peut prouver |
| « En continu, quatre agents » | les missions s'enchaînent, une à quatre à la fois, jusqu'à ce que vous disiez « pause » |
| « Reporte M12 », `/reporter M12` | le compte rendu M12 entre dans l'arbre, après votre accord sur les niveaux (sauf en continu) |
| « Que sait-on déjà de X ? » | recherche dans l'arbre, les comptes rendus et les actes gardés |
| « Raconte cette histoire dans sa fiche » | une anecdote tirée d'un acte relu |
| « Refais le site », « change les couleurs de l'affiche » | pages refaites à partir de l'arbre |
| « Montre la lignée du nom sur l'affiche » | un fil de couleur, de père en fils ou de mère en fille |
| « Mets aussi mes enfants, change le titre, raconte cet ancêtre » | réglages de l'affiche : titre, conjoint, descendants, ancêtre mis en avant, format, carte des communes |
| « Mes ancêtres viennent du Finistère » (sans recette) | donner l'adresse du site des archives du département et dire s'il exige un compte ; l'agent l'essaie, puis écrit la recette pour les suivants |

## Sans agent

L'arbre se remplit aussi à la main, dans `arbre.json` ([FORMAT.md](FORMAT.md) dit comment). Ces commandes marchent seules ; ajouter `--exemple` pour les essayer sur la famille inventée, ou `--donnees <dossier>` pour tenir plusieurs arbres. L'import d'un GEDCOM, lui, demande un agent.

| Commande | Ce qu'elle fait |
|---|---|
| `node outils/demarrer.mjs "Prénoms NOM"` | crée `mes-donnees/` avec la personne de départ |
| `node outils/etat.mjs` | bilan par génération |
| `node outils/trous.mjs` | cases vides et liens à prouver |
| `node outils/deja.mjs <nom>` | ce qu'on sait déjà d'un nom |
| `node outils/valider.mjs` | contrôle du fichier : format, dates impossibles, doublons |
| `node outils/reporter.mjs rapports/<id>.md` | montre ce qu'un compte rendu changerait ; `--appliquer` l'écrit |
| `node outils/site.mjs` | fabrique `mes-donnees/site/index.html` |
| `node outils/affiche.mjs --pdf` | fabrique `mes-donnees/affiche/affiche.html` et son PDF |

## Limites
- **Dix départements ont une recette**, surtout en Normandie et dans le Maine : [la liste](archives/README.md). Le site de l'Orne est fermé jusqu'en mars 2027, et la recette de la Seine-Maritime est partielle. Ailleurs, l'agent peut chercher, mais il découvre le site ; la première mission sera plus lente. Aucune recette hors de France.
- **Rien sur les vivants**, ni sur une personne née il y a moins de cent ans, sauf si la famille la dit décédée ou si elle figure au fichier des décès.
- **Les actes récents ne sont pas en ligne**, souvent moins de 75 à 100 ans pour les naissances. Pour vos grands-parents, le livret de famille ira plus vite.
- **L'agent se trompe parfois** en lisant une écriture ancienne. Il marque `[?]` ses lectures douteuses et garde l'image : relisez l'acte avant d'accepter un lien.
- **L'arbre est une ascendance** : parents, grands-parents, et ainsi de suite. Les frères et sœurs s'affichent, mais n'ont pas leur propre branche.
- **Pas d'export GEDCOM** pour l'instant.
- **Version jeune** : pas encore essayés, les recherches en continu dans une session ouverte sur ce dépôt, la question « jusqu'où peut-on remonter ? », le parcours sur Mac et un agent autre que Claude. Le détail est à la fin de [CONTRIBUER.md](CONTRIBUER.md).

## Faire imprimer
- **Choisir ses couleurs** : en haut d'`affiche.html`, quatre boutons essaient les palettes (sauge, vieux rose, argile, bruyère). Écrire la préférée dans `config.json`, `affiche.palette`, ou le demander à l'agent.
- **Relire ce qui sera imprimé** : `node outils/affiche.mjs --preuves` montre en pâle les ancêtres qu'aucune chaîne d'actes ne relie à la personne de départ. C'est le moment de décider si on les garde.
- **Juger les petits textes** : `node outils/affiche.mjs --epreuve --pdf` donne une page A4 découpée dans l'affiche, à taille réelle. L'imprimer chez soi à 100 %, vérifier que le trait mesure 10 cm, puis lire les noms du bord à 50 cm.
- **Au labo ou à la repro** : `node outils/affiche.mjs --pdf`, et donner le PDF tel quel, imprimé à 100 % sans ajustement à la page. Papier mat de 200 à 230 g : le brillant reflète sous la vitre, un papier fin gondole dans le cadre. Coupe au massicot : le filet près du bord trahit une coupe de travers.
- **Fond perdu** : par défaut, le PDF déborde de 3 mm de chaque côté (506 × 706 mm pour un 50x70), pour un imprimeur qui coupe après l'impression. Si le labo imprime au format exact, ou pour une impression chez soi, mettre `fond_perdu_mm` à 0, et `"fond": "blanc"` si l'imprimante ne va pas jusqu'au bord (voir [FORMAT.md](FORMAT.md)).
- **Cadre** : un plexiglas d'entrée de gamme reflète beaucoup plus qu'un verre.

## Vos données
- **Elles restent sur votre ordinateur**, dans `mes-donnees/`, que git ignore : rien n'est publié. Les images des actes passent par votre dossier de téléchargement avant d'y être rangées.
- **L'agent les lit pour travailler** : elles passent donc par le fournisseur d'IA que vous avez choisi, et les noms cherchés sont tapés sur les sites consultés.
- **Sauvegardez ce dossier vous-même** : il n'existe nulle part ailleurs.
- **Ne mettez pas le site en ligne tel quel** : il nomme les personnes vivantes de votre famille.
- **Changer de version de l'outil** : télécharger la nouvelle, puis y copier votre `mes-donnees/` (avec git : `git pull`, qui n'y touche pas). Si l'agent a corrigé ou écrit une recette dans `archives/`, copiez-la aussi, ou proposez-la au projet.

Lisez [REGLES.md](REGLES.md) : rien sur les personnes vivantes, pas de contournement des protections des sites. Vérifiez aussi les conditions d'utilisation des sites où vous avez un compte.

## Où est quoi

| | |
|---|---|
| `mes-donnees/` | votre arbre, vos actes, les comptes rendus, le site et l'affiche ; créé par `/demarrer` |
| `exemple/` | la famille inventée |
| [FORMAT.md](FORMAT.md) | le fichier de l'arbre, les réglages, le compte rendu de mission |
| [REGLES.md](REGLES.md) | personnes vivantes, sites d'archives, preuve |
| [archives/](archives/README.md) | comment lire chaque site d'archives, et comment ajouter un département |
| [CLAUDE.md](CLAUDE.md), [AGENTS.md](AGENTS.md) | les consignes que lit votre agent, Claude ou un autre |
| `.claude/` | les procédures `/demarrer`, `/mission`, `/reporter` et les trois rôles d'archiviste |
| `outils/`, `gabarits/`, `fonds/` | le programme, la mise en page, les fonds de carte |
| [CONTRIBUER.md](CONTRIBUER.md) | modifier l'outil |

## Licence
MIT pour le code. Les communes viennent de l'API Découpage administratif (geo.api.gouv.fr), sous Licence Ouverte Etalab ; les contours des départements, de [france-geojson](https://github.com/gregoiredavid/france-geojson), d'après l'IGN.
