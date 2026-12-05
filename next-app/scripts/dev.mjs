import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import path from "node:path"

const isWindows = process.platform === "win32"
const nextBin = path.resolve("node_modules", ".bin", isWindows ? "next.cmd" : "next")
const command = existsSync(nextBin) ? nextBin : "next"

const child = spawn(command, ["dev"], {
  stdio: ["inherit", "pipe", "inherit"],
  env: process.env,
})

let opened = false

function openBrowser(url) {
  if (opened || process.env.NO_OPEN === "1") return
  opened = true

  const opener = process.platform === "darwin" ? "open" : isWindows ? "cmd" : "xdg-open"
  const args = isWindows ? ["/c", "start", "", url] : [url]

  try {
    const proc = spawn(opener, args, { stdio: "ignore", detached: true })
    proc.on("error", () => {})
    proc.unref()
  } catch {
    // Si no se puede abrir el navegador, el servidor sigue funcionando.
  }
}

child.stdout.on("data", (chunk) => {
  process.stdout.write(chunk)

  const match = chunk.toString().match(/https?:\/\/localhost:(\d+)/)
  if (match) openBrowser(`http://localhost:${match[1]}/sign-in`)
})

child.on("exit", (code) => process.exit(code ?? 0))

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    if (!child.killed) child.kill(signal)
  })
}
