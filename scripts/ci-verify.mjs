import { mkdir, writeFile } from "node:fs/promises"
import { spawn } from "node:child_process"

const checks = [
  ["typecheck", "pnpm", ["typecheck"]],
  ["lint", "pnpm", ["lint"]],
  ["test", "pnpm", ["test"]],
  ["content:validate", "pnpm", ["content:validate"]],
  ["content:report", "pnpm", ["content:report"]],
  ["assets:check", "pnpm", ["assets:check"]],
]

await mkdir("reports", { recursive: true })
const report = { generatedAt: new Date().toISOString(), success: true, checks: [] }
const errors = []

for (const [name, command, args] of checks) {
  const startedAt = Date.now()
  const result = await new Promise((resolve) => {
    const child = spawn(command, args, { shell: process.platform === "win32" })
    let stdout = ""
    let stderr = ""
    child.stdout.on("data", (chunk) => { stdout += chunk })
    child.stderr.on("data", (chunk) => { stderr += chunk })
    child.on("close", (code) => resolve({ code: code ?? 1, stdout, stderr }))
  })
  const entry = { name, status: result.code === 0 ? "passed" : "failed", durationMs: Date.now() - startedAt }
  report.checks.push(entry)
  if (result.code !== 0) {
    report.success = false
    errors.push(`## ${name}\n${result.stdout}\n${result.stderr}`)
  }
}

await writeFile("reports/ci-report.json", `${JSON.stringify(report, null, 2)}\n`)
await writeFile("reports/errors.log", errors.length ? `${errors.join("\n\n")}\n` : "")
console.log(`CI ${report.success ? "réussie" : "échouée"}. Rapport: reports/ci-report.json`)
process.exit(report.success ? 0 : 1)
