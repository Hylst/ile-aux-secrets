# L'Île aux secrets

Aventure point-and-click en quatre zones. Une carte déchirée, un carnet, une île
absente des cartes : on explore, on collecte, on résout les énigmes du vieux
pirate.

## Commandes

```bash
pnpm install
pnpm dev
pnpm build
```

Le build statique est écrit dans `out/` (`output: 'export'`, `basePath`
`/ile-aux-secrets`). Il est servi sur https://games.hylst.fr/ile-aux-secrets/.

## Notes de conversion

Le prototype Next.js utilisait des en-têtes `headers()` incompatibles avec
l'export statique. Ils ont été retirés, `output: 'export'` et `basePath` ajoutés,
les chemins d'images et d'audio passés en relatif, `@vercel/analytics` retiré.
Aucun appel réseau au runtime.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.
