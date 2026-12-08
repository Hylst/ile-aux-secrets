# Protocole de test sur appareils réels

Date : 07/12/2026
Statut : protocole prêt, aucun appareil réel disponible ce jour.
Portée : L'Île aux secrets, version 2.8.2 et suivantes.

## Pourquoi ce document

Les 87 badges `Tactile` de games.hylst.fr reposent sur des tests headless et
des vérifications statiques. Aucun iPhone ni Android réel n'a encore été
utilisé pour ce jeu. Ce protocole décrit la manipulation exacte à faire, les
preuves à garder et les critères qui autorisent le mot « vérifié » dans la
documentation.

## Appareils minimum

| Appareil | Système | Navigateur | Pourquoi |
| --- | --- | --- | --- |
| iPhone SE ou 13 mini | iOS 17 ou plus | Safari | Petit écran 375 x 667, encoche et barre Safari |
| Android milieu de gamme | Android 13 ou plus | Chrome | Rendu tactile, lecteur d'écran TalkBack |
| Un grand écran | tablette ou ordinateur | Safari, Chrome | Contrôle desktop 1440 x 900 |

Un seul iPhone et un seul Android suffisent pour la première passe. Noter le
modèle exact, la version d'iOS ou d'Android, la version du navigateur, la date et
le réseau utilisé.

## Préparation

1. Servir la production `https://games.hylst.fr/ile-aux-secrets/` ou le build
   local avec `node scripts/serve-out.mjs out 4174` et l'adresse IP du poste sur
   le réseau local.
2. Vider les données du site pour partir d'une partie neuve.
3. Activer le mode avion trente secondes après le premier chargement pour
   vérifier que le jeu reste jouable hors ligne une fois chargé.
4. Préparer une feuille de relevé avec les colonnes : étape, attendu, observé,
   capture, bloquant oui ou non.

## Parcours à rejouer

### A. Titre et onboarding

- Le titre s'affiche sans débordement en portrait et en paysage.
- Le bouton « Commencer l'aventure » réagit au premier tap.
- Le clavier virtuel ne masque pas le champ du nom.
- Le choix de motivation reste accessible au doigt, puis « Ouvrir le carnet »
  reste visible au-dessus du clavier.
- L'introduction se passe au doigt, la narration démarre après un geste, la
  pause et la reprise fonctionnent.
- En 320 px de large, aucun défilement horizontal.

### B. Carte et scène

- Les 18 marqueurs sont séparés et chacun fait au moins 44 px.
- Les boutons d'indice, les chips de zone, le journal, les réglages audio et la
  pause sont atteignables au pouce.
- Les médaillons de la scène se touchent sans zoom.
- Le texte de scène peut être passé au tap sans masquer les choix.
- L'inventaire se replie et ne recouvre ni les choix ni le détail.
- Le journal s'ouvre, ses onglets se touchent, la recherche et les filtres
  fonctionnent, puis il se ferme.
- Le bouton Calques ouvre un panneau nommé, les trois cases se touchent, et la
  fermeture par Échap rend le focus au bouton.
- Le calque de Marie ouvre la faille après une première fin ; la route de la
  chambre des cartes reste disponible.

### C. Audio et sauvegarde

- La musique et les effets démarrent après un geste, jamais avant.
- Le bouton de réglage du son est réversible et le réglage survit à un
  rechargement.
- Une partie avancée se sauvegarde, se recharge et reprend au même endroit.
- Une sauvegarde corrompue à la main dans les outils du navigateur ne bloque
  pas le jeu et la sauvegarde de secours est proposée.

### D. Branche des veilleurs

- Après une première fin, la route de la cale apparaît sur la plage.
- La cale, le carré du capitaine, le compas, la chambre des cartes, la note en
  marge et la chapelle basse se jouent au doigt.
- L'horloge des marées et les deux plaques sont atteignables.
- La dernière porte ouvre La Passeuse et l'historique affiche 2/4 fins.
- Le rechargement conserve les deux fins.

### E. Accessibilité système

- TalkBack sur Android et VoiceOver sur iPhone annoncent le nom des boutons
  principaux : Commencer, Ouvrir le carnet, Journal, Pause, Retour à la carte,
  Inventaire.
- Le zoom système à 200 % ne provoque pas de débordement horizontal.
- Le mode mouvement réduit ne bloque pas les transitions.
- Le mode sombre du système ne casse pas les contrastes du jeu.

## Relevé et preuves

Pour chaque étape :

- capture d'écran ou enregistrement court ;
- nom du modèle, version du système et du navigateur ;
- résultat attendu, résultat observé ;
- erreur console éventuelle, relevée avec l'inspecteur Safari ou le débogage
  distant Chrome ;
- requête externe éventuelle, cherchée dans l'onglet réseau.

## Critères de sortie

La passe est validée si :

- aucun débordement horizontal en portrait sur les cinq écrans testés ;
- toutes les commandes principales font au moins 44 px ;
- aucune erreur console ni requête externe ;
- la narration et les musiques démarrent après un geste ;
- une sauvegarde avancée se recharge ;
- La Passeuse s'ouvre au doigt et l'historique reste à 2/4 après rechargement ;
- aucun blocage du clavier virtuel sur l'onboarding.

Un seul critère en échec suffit à retirer la mention « vérifié sur appareil
réel » et à ouvrir un correctif. Les tests headless restent la couverture
permanente ; ils ne remplacent pas cette passe.
