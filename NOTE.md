# Note : nos choix Brandak pour le Musée des réussites 2046

Appli en ligne : https://ghassen-stack.github.io/musee/

Notre appli est une galerie 3D qui expose 18 réussites de l'Humanité (2006–2046), guidée par le robot NOVA : visite guidée, recherche, quiz, favoris, module « Info ou intox ». Nous avons utilisé **quatre designs du pack, dont un détourné**, chacun à l'endroit où il aide le visiteur. Tout est vérifiable sur le lien en ligne.

## Designs utilisés

**1. Onboarding en 3 écrans (première visite, accueil).**
Une galerie en 3D se prend en main en quelques secondes si l'on sait qu'il faut glisser pour tourner et cliquer sur un tableau. L'écran « bienvenue » l'explique, l'écran « explorer » présente recherche, plan et favoris, l'écran « réglages » présente le contraste élevé, l'écoute à voix haute et NOVA. L'onboarding ne s'ouvre qu'une fois, jamais sur un lien partagé vers une œuvre, et se rouvre depuis « À propos ».

**2. Écran vide de la page Favoris.**
Quand il n'y a aucun favori, l'illustration « explorer » (recherche, cœur, étoile, boussole) invite à explorer, avec un bouton vers la galerie. Une page blanche devient une invitation à agir.

**3. Bloc d'aide dans « À propos ».**
L'illustration « réglages », avec ses interrupteurs, accompagne l'aide : comment tourner dans la galerie, où est le contraste élevé, et un bouton « Revoir l'introduction ». Elle sert notre engagement d'accessibilité.

**4. Image de partage (Open Graph).**
Le visuel du pack a été adapté : titre « Musée des réussites 2046 », sous-titre « Galerie 3D · visite guidée avec NOVA » et notre adresse. Il s'affiche quand on colle le lien dans un message ou sur LinkedIn.

## Design détourné : la carte « Je participe à… » devient la carte de visiteur

Dans Brandak, c'est une carte d'événement. Chez nous (page « Ma carte »), c'est une carte de visiteur **vivante** :
- le prénom est saisi par le visiteur ;
- le titre passe de « Nouveau visiteur » à « Explorateur », puis « Gardien du futur » quand les 18 œuvres sont vues ;
- la photo est celle de la dernière œuvre mise en favori ou consultée ;
- le pied de carte compte les œuvres vues sur 18 ;
- le QR code ramène au musée : montrer sa carte, c'est inviter quelqu'un à visiter ;
- elle peut être imprimée ou enregistrée en PDF, et rappelle notre participation à la Nuit de l'Info 2026.

La carte reprend le design du pack (carte bleue, nom en gras, pastille, grande image, QR code, pied de carte) mais est reconstruite en HTML pour être dynamique.

## Identité visuelle cohérente

Les designs du pack (fond clair, bleu) vivent dans l'univers sombre de la galerie (néon cyan, orange, indigo) grâce à un principe simple : les écrans du pack sont posés sur leur fond clair d'origine, à l'intérieur d'un cadre sombre à liseré cyan, la couleur du sol de la galerie. Les boutons reprennent l'indigo de l'appli, et le liseré orange de focus est conservé. Le mode « Contraste élevé » s'applique aussi aux écrans du pack.

## Pourquoi si peu de designs

Nous avons préféré peu de designs, bien placés, plutôt que de remplir l'appli. Chacun répond à un besoin précis : comprendre, relancer l'exploration, aider, partager, revenir.

## Ce que nous avons créé nous-mêmes

Le code d'intégration (`brandak.js`), le QR code de l'adresse du musée, et le texte de l'image de partage. Les illustrations d'onboarding sont celles du pack, sans modification.

Nous avons aussi dessiné, dans le même style que le pack (bleu, marine, or, coins arrondis), quelques éléments qui ne sont **pas** des designs Brandak : les icônes rondes des 6 salles (plan et pages de salle), l'écran « aucune œuvre trouvée » de la recherche, le badge de fin de quiz, et deux visuels pour LinkedIn.

*Équipe : à compléter avec les noms de l'équipe. Brandak : https://brandak.app/*
