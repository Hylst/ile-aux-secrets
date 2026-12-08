# Performance et accessibilité mesurées

Date : 07/12/2026, complétée le 08/12/2026 pour le build 2.12.0.
Build mesuré : production 2.8.0 pour le tableau de référence, build final
2.12.0 en local pour la clôture du lot 6.
Note : le tableau de référence reste la production 2.8.0. La 2.12.0 est mesurée
sur le serveur de test local, sans compression ; la mesure de production du
titre reste à reporter après le déploiement.
Outil : Lighthouse 12.8.2, profil mobile par défaut (412 x 823, throttling 4G,
CPU x4), Chrome headless.

## Résultats

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | CLS | LCP | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Titre | 1,00 | 1,00 | 1,00 | 1,00 | 0,000 | 1 379 ms | 18 ms |
| Carte, sauvegarde avancée | 0,91 | 0,91 | 1,00 | 1,00 | 0,000 | 3 481 ms | 35 ms |
| Scène du village | 0,94 | 0,96 | 1,00 | 1,00 | 0,001 | 3 104 ms | 36 ms |

La quatrième page prévue, l'écran de fin, n'est pas une page froide : la
sauvegarde ramène une vue `ending` sur la carte, et l'écran de fin n'existe
qu'après une interaction. Il n'est donc pas mesuré par Lighthouse. Il reste
couvert par les tests E2E et par `check-touch`, qui rejouent les quatre fins.

## Mesure locale du build 2.12.0

Outil : Lighthouse 12.8.2, profil mobile par défaut, serveur local
`scripts/serve-out.mjs` sans compression. Les performances ne sont donc pas
comparables aux chiffres de production ci-dessus ; l'accessibilité, les bonnes
pratiques et le CLS le sont.

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | CLS | LCP | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Titre | 0,76 | 1,00 | 1,00 | 0,92 | 0,000 | 6,8 s | 40 ms |
| Carte, sauvegarde avancée | 0,76 | 1,00 | 1,00 | 0,92 | 0,000 | 6,5 s | 30 ms |
| Scène du village | 0,75 | 1,00 | 1,00 | 0,92 | 0,001 | 7,1 s | 40 ms |

Mesure de production du titre, déploiement 2759 : performance 0,97,
accessibilité 1,00, bonnes pratiques 1,00, SEO 1,00, CLS 0,000, LCP 2,6 s,
TBT 30 ms.

Le SEO local à 0,92 vient du serveur de test, qui ne sert pas les fichiers de
production attendus par Lighthouse. Les trois écarts de contraste de la 2.8.0
sont corrigés : 11 nœuds sur la carte et 2 sur la scène au départ, puis un audit
axe-core permanent sur la carte, les lieux verrouillés, la scène, les fiches
d'indice, le carnet sonore et tous les onglets du journal.

## Budgets

| Indicateur | Plancher 2.8.1 | Cible |
| --- | --- | --- |
| Performance mobile | 0,85 | 0,90 |
| Accessibilité mobile | 0,90 | 1,00 en vague 6 |
| Bonnes pratiques | 1,00 | 1,00 |
| SEO | 1,00 | 1,00 |
| CLS | moins de 0,10 | moins de 0,05 |
| JavaScript initial | moins de 1,01 Mo | pas de hausse |
| Poids total du build | moins de 20 Mo | moins de 18,5 Mo |

Mesures de référence du build 2.8.0 :

- JavaScript initial : 916 997 octets sur 7 fichiers, environ 240 Ko transférés
  en compression.
- Poids total du dossier `out` : 18 184 253 octets, 139 fichiers.

## Écarts d'accessibilité constatés

Lighthouse signale trois points que `check-a11y` ne voit pas, car il ne vérifie
que les noms accessibles des commandes.

1. Contraste insuffisant sur la carte et la scène : en-têtes, libellés de zone,
   chips de destination, légende, fil d'Ariane et compteurs. Les ratios vont de
   1,60 à 3,84 pour un seuil de 4,5.
2. Cibles des boutons d'indice à 20 x 20 px sur la carte, sous le minimum de
   24 x 24 px.
3. Bouton d'inventaire : le texte visible `8/9` et `89 %` n'est pas repris dans
   le nom accessible `Inventaire : 8 objets`.

Décision : ces trois points sont corrigés en 2.12.0. Le contraste passe par une
couleur `primary-readable` sur les textes dorés de petite taille, les cibles
d'indice atteignent 44 px et le nom accessible de l'inventaire reprend son
compteur. Lighthouse local donne 1,00 en accessibilité sur le titre, la carte et
la scène. La mesure de production reste à reporter après le déploiement.

## Reproduction

Titre sur la production :

```bash
npx --yes lighthouse@12.8.2 "https://games.hylst.fr/ile-aux-secrets/" \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output-path=ile-lh-titre.json \
  --chrome-flags="--headless=new --no-sandbox" --quiet
```

Carte et scène sur le build local, avec le serveur de test et sa route de semis
`/ile-aux-secrets/__seed?state=map` ou `?state=scene` :

```bash
node scripts/serve-out.mjs out 4174
npx --yes lighthouse@12.8.2 \
  "http://127.0.0.1:4174/ile-aux-secrets/__seed?state=map" \
  --only-categories=performance,accessibility,best-practices,seo \
  --output=json --output-path=ile-lh-carte.json \
  --chrome-flags="--headless=new --no-sandbox" --quiet
```

La route `__seed` n'existe que dans `scripts/serve-out.mjs`. Elle ne fait pas
partie du dossier `out` et n'est jamais servie en production. Les mesures
locales ne sont pas comparables à la production : le serveur de test ne compresse
pas les fichiers. Les chiffres du tableau viennent donc de la production, avec
un profil Chrome pré-rempli pour la carte et la scène.
