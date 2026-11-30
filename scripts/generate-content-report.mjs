import { spawn } from "node:child_process"

const result = await new Promise((resolve) => {
  const child = spawn("pnpm", ["exec", "vitest", "run", "lib/content-report.test.ts"], { stdio: "inherit", shell: process.platform === "win32" })
  child.on("close", (code) => resolve(code ?? 1))
})

process.exit(result)
