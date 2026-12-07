#!/usr/bin/env node
/**
 * Rejoue la suite E2E contre la production servie.
 * Usage : node scripts/run-e2e-prod.mjs [--url=https://...]
 */
import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cli = join(root, 'node_modules', '@playwright', 'test', 'cli.js')
const explicit = process.argv.find((value) => value.startsWith('--url='))?.slice('--url='.length)
const base = explicit ?? process.env.E2E_BASE_URL ?? 'https://games.hylst.fr/ile-aux-secrets/'
const target = base.endsWith('/') ? base : `${base}/`

const child = spawn(process.execPath, [cli, 'test'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, E2E_BASE_URL: target },
})
child.on('exit', (code) => process.exit(code ?? 1))
