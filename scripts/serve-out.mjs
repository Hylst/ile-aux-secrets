#!/usr/bin/env node
/**
 * Sert le dossier `out` avec le prefixe /ile-aux-secrets/, comme la production.
 * Usage : node scripts/serve-out.mjs [racine] [port]
 */
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize, resolve } from 'node:path'

const root = resolve(process.argv[2] ?? 'out')
const port = Number(process.argv[3] ?? 4174)
const prefix = '/ile-aux-secrets/'

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
}

/** Sauvegarde de depart pour les mesures Lighthouse locales. */
function seedSave(state) {
  const base = {
    schemaVersion: 6,
    currentView: 'map',
    currentZone: null,
    discoveredZones: ['plage', 'interieur_epave', 'foret', 'clairiere', 'grotte', 'village', 'montagne'],
    inventory: ['pelle', 'cle_rouillee', 'carte_montagne', 'medaillon', 'lanterne', 'boussole', 'corde', 'journal_pirate'],
    unlockedZones: ['plage', 'foret', 'clairiere', 'grotte', 'village', 'montagne'],
    interactedHotspots: ['epave', 'coffre_sable', 'bouteille', 'coquillage_poli', 'caisse', 'journal_bord', 'arbre_creux', 'arbre_grave', 'puits', 'vieil_homme', 'inscriptions', 'cristaux', 'fresque', 'taverne'],
    volume: 0,
    sfxEnabled: false,
    musicEnabled: false,
    journalEntries: [],
    visitCount: { plage: 2, foret: 2, clairiere: 2, grotte: 2, village: 2 },
    totalMoves: 42,
    gameStartTime: 1_700_000_000_000,
    gameCompleted: false,
    completedEndingId: null,
    chapterId: 'coeur',
    flags: ['message_bouteille_lu', 'initiales_dechiffrees', 'ermite_rencontre', 'confiance_ermite', 'fresque_observee', 'trace_marie', 'piste_veilleur'],
    cluesFound: ['trace_crane', 'trace_marie'],
    choiceHistory: [],
    lastNarrativeEvent: null,
    playerName: 'Camille',
    motivation: 'aventure',
    endingHistory: [],
    hypotheses: {},
  }
  if (state === 'scene') return { ...base, currentView: 'scene', currentZone: 'village' }
  return base
}

createServer((request, response) => {
  const urlPath = decodeURIComponent((request.url ?? '/').split('?')[0])
  if (!urlPath.startsWith(prefix)) {
    response.writeHead(302, { Location: prefix })
    response.end()
    return
  }
  if (urlPath === `${prefix}__seed`) {
    const state = new URL(request.url ?? '/', 'http://127.0.0.1').searchParams.get('state') ?? 'map'
    const html = `<!doctype html><html lang="fr"><meta charset="utf-8"><title>mesure locale</title><script>localStorage.setItem("ile_aux_secrets_v2_save", ${JSON.stringify(JSON.stringify(seedSave(state)))});location.replace(${JSON.stringify(prefix)});</script></html>`
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' })
    response.end(html)
    return
  }
  let relative = urlPath.slice(prefix.length)
  if (relative === '' || relative.endsWith('/')) relative += 'index.html'
  const unsafe = normalize(relative)
  if (unsafe.startsWith('..')) {
    response.writeHead(403)
    response.end('interdit')
    return
  }
  let file = join(root, unsafe)
  if (!existsSync(file) || statSync(file).isDirectory()) {
    const withIndex = join(root, unsafe, 'index.html')
    if (existsSync(withIndex)) file = withIndex
    else if (existsSync(join(root, `${unsafe}.html`))) file = join(root, `${unsafe}.html`)
    else {
      response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
      response.end('introuvable')
      return
    }
  }
  response.writeHead(200, {
    'content-type': types[extname(file).toLowerCase()] ?? 'application/octet-stream',
    'cache-control': 'no-store',
  })
  const stream = createReadStream(file)
  stream.on('error', (error) => {
    console.error(`lecture impossible : ${file} (${error.message})`)
    if (!response.headersSent) response.writeHead(500)
    response.end()
  })
  response.on('error', () => stream.destroy())
  stream.pipe(response)
}).listen(port, '127.0.0.1', () => {
  console.log(`out servi sur http://127.0.0.1:${port}${prefix}`)
})
