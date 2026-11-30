import { readdir, readFile, writeFile } from "node:fs/promises"
import { extname, join, relative } from "node:path"

const root = join(process.cwd(), "public/assets/images")
const manifestPath = join(root, "asset-manifest.json")
const allowedExtensions = new Set([".webp"])
const metadataByPath = new Map()

const walk = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const absolute = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...(await walk(absolute)))
    else files.push(absolute)
  }
  return files
}

const existing = JSON.parse(await readFile(manifestPath, "utf8"))
for (const asset of existing.assets ?? []) metadataByPath.set(asset.path, asset)

const files = (await walk(root))
  .filter((file) => file !== manifestPath)
  .sort()

const assets = files.map((file) => {
  const path = relative(root, file).replaceAll("\\", "/")
  const extension = extname(file).toLowerCase()
  if (!allowedExtensions.has(extension)) {
    throw new Error(`Asset non-WebP détecté: ${path}`)
  }
  return metadataByPath.get(path) ?? {
    path,
    role: "unclassified",
    alt: path.replace(/[-_]/g, " ").replace(/\.webp$/, ""),
  }
})

const missing = (existing.assets ?? []).filter((asset) => !assets.some((next) => next.path === asset.path))
if (missing.length > 0) {
  throw new Error(`Assets référencés mais absents: ${missing.map((asset) => asset.path).join(", ")}`)
}

await writeFile(
  manifestPath,
  `${JSON.stringify({ ...existing, format: "webp", assets }, null, 2)}\n`,
)
console.log(`Manifeste généré: ${assets.length} assets WebP.`)
