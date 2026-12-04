# Musée des réussites de l'Humanité (2006–2046)

Sujet national, Nuit de l'Info 2026. Site statique en HTML, CSS et JavaScript, sans dépendance.

- Accueil : galerie 3D à 6 murs, rotation à la souris ou au doigt, zoom sur les tableaux
- Photos libres via l'API Wikipédia pour les œuvres historiques (auteur et licence liés), illustrations originales sinon
- Guide robot NOVA
- Module « Info ou intox » : score multicritères expliqué, 3 exemples, aide IA facultative, limites affichées
- 18 illustrations originales générées par le code
- Page « Constellation de l'Humanité » : ciel interactif, frise 2006–2046, voyage guidé, étoile du visiteur
- 6 salles, 18 œuvres : 12 historiques avec source, 6 fictions signalées
- Visite guidée reprenable, exposition éphémère, collection insolite
- Recherche et filtres, favoris locaux, partage par lien, quiz
- Lecture audio, contraste élevé, navigation clavier, mobile

## Lancer
Ouvrir `index.html` dans un navigateur. Les liens vers les sources demandent Internet.

## Publier avec GitHub Pages
Settings > Pages > Deploy from a branch > `main` / `(root)`.

## DocAgent
Renseigner `DOCAGENT_URL` dans `data.js` pour afficher « Analyser avec DocAgent » sur chaque fiche.

# Défi « Info ou intox ? »

**Site public : https://ghassen-stack.github.io/musee/#/intox**

## Présentation
Module intégré au musée (sujet national). L'utilisateur colle un texte et obtient un indice sur 100, les indices repérés avec leur extrait, et la liste de ce qui reste inconnu.

## Méthode
Score multicritères : 50 points de départ, plus les poids ci-dessous, borné de 0 à 100.

| Critère | Poids |
|---|---|
| Source nommée ou lien | +20 |
| Date précise | +8 |
| Formulation nuancée | +7 |
| Vocabulaire sensationnaliste | -20 |
| Pression pour partager | -18 |
| Affirmation absolue | -12 |
| Source anonyme | -12 |
| Chiffres sans source | -10 |
| Ponctuation ou majuscules excessives | -8 |

- 30 ou moins : nombreux signaux trompeurs.
- 70 ou plus, avec source et sans annonce future : indices de fiabilité élevés.
- Sinon : incertain.

## Usage de l'IA
Sur demande, une IA (Groq, via notre serveur DocAgent) liste les affirmations à vérifier, les procédés de persuasion et des questions à se poser. Elle ne dit pas si c'est vrai et ne modifie pas le score.

## Démonstration
Ouvrir le site public, puis cliquer sur les trois boutons d'exemple :
1. **Information fiable** : lancement du télescope James Webb, avec source et date.
2. **Information trompeuse** : « remède miracle », urgence et sources anonymes.
3. **Difficile à vérifier** : annonce sur une future batterie.

## Limites
- Le module évalue la forme du texte, pas sa vérité, et n'ouvre pas les sources.
- Les poids sont choisis par l'équipe, non calibrés sur un corpus.
- Conçu surtout pour le français.
- Un mensonge bien écrit citant une fausse source peut obtenir un bon score.


# Défi Brandak « Des designs pro dans votre appli, sans designer »

Designs du pack intégrés (voir `NOTE.md`) : onboarding en 3 écrans (`assets/onb-*.webp`), état vide des favoris, bloc d'aide dans « À propos », image de partage Open Graph (`assets/og.png`), et la carte « Je participe à… » détournée en carte de visiteur (`#/carte`, `assets/qr.svg`). Code : `brandak.js` et fin de `style.css`.
