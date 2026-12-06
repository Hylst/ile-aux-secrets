# Rapport du lot 2 : hypothèses et recherche

Date : 6 décembre 2026. Version : 2.7.0. Déploiement 2701, build `7881bc2`.

## Périmètre livré

Le lot 2 transforme le journal en carnet d'enquête actif. Il ne valide aucune
réponse unique : il montre ce que les indices soutiennent, nuancent ou
contredisent.

- Quatre questions ouvertes : paternité d'Étienne, autre nom de Marie, choix du
  gardien, transmission ou protection du trésor.
- Deux lectures par question. Chaque lecture exige au moins deux indices
  découverts et au moins un indice qui la soutient.
- Trois indices au maximum par hypothèse, avec un verdict qui distingue
  compatible, contradictoire, fragile et insuffisant.
- Note de journal à la validation, phrase d'épilogue conditionnelle, sans
  modifier ni bloquer les trois fins existantes.
- Recherche sans accents et filtres Tous, À relire et Reliés dans les indices.
- Compteur de preuves reliées dans le menu pause et dans le pied du journal.

## Décisions

- Le schéma de sauvegarde passe de 5 à 6. Les liens inconnus, non découverts ou
  sans appui sont retirés au chargement plutôt que de faire échouer la partie.
- Une hypothèse retenue est une lecture provisoire, pas un fait. Les textes
  emploient compatible, plausible, ne prouve pas et reste incertain.
- Les contradictions ne désactivent pas le bouton de validation : le carnet
  doit pouvoir consigner une lecture contestée.
- Les épilogues sont ajoutés à toutes les fins, y compris le départ sans trésor.
- La recherche couvre le libellé, la description, l'observation,
  l'interprétation, la conclusion, la piste suivante et le nom des lieux liés.

## Contrôles exécutés

| Contrôle | Résultat |
| --- | --- |
| `pnpm typecheck` | vert |
| `pnpm test` | 101 tests, 7 fichiers, vert |
| `pnpm content:validate` | vert, 62 tests de contenu |
| `pnpm content:report` | vert |
| `pnpm build` | vert |
| E2E local, 5 viewports | vert |
| E2E production, 5 viewports | vert, zéro erreur console |
| `check-prod`, `check-touch`, `platform-smoke`, `check-save-resilience` | verts |
| `check-a11y --games=ile-aux-secrets` | 0 commande sans nom |
| OCR | sans objet, aucun nouveau média |

L'E2E local couvre 320 x 568, 390 x 844, 1024 x 768, 1440 x 900 et
1920 x 1080 : quatre questions visibles, bouton désactivé sans indice puis avec
un seul indice, verdict compatible avec deux indices, contradiction visible,
sauvegarde et rechargement, recherche par nom, filtre Reliés, compteur du menu
pause, délier puis relier, aucun débordement et aucune erreur console.

La production sert le même hash que le build local (`651938d2aaa39464`)
et le jeu y affiche la version 2.7.0.

## Limites

- Les tests sur iPhone et Android réels restent manuels.
- L'effet d'épilogue est couvert par test unitaire, pas par un parcours E2E de
  fin complet dans ce lot.
- Le lot 1 (acte V, épave de 1782, chapelle basse, fin de la Passeuse) reste à
  faire et dépend d'une décision sur la nouvelle fin.
- Le lot 3 (voix) et les lots 4 à 7 ne sont pas entamés.

## Suite

Commencer le lot 1 par le livre de bord de 1782, puis décider si la fin de la
Passeuse est une quatrième fin ou une variante conditionnelle. Le tableau de
suivi du plan est à jour.
