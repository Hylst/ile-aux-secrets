"use client"

// =============================================
// Page finale du journal, imprimable et exportable en texte local.
// =============================================

import { useGame } from "@/lib/game-context"
import { buildFinalPage, finalPageFilename } from "@/lib/final-page"

function printPage(plainText: string) {
  const win = window.open("", "_blank")
  if (!win) return
  win.opener = null
  win.document.title = "L'Île aux Secrets, page finale"
  const style = win.document.createElement("style")
  style.textContent = "body{font-family:Georgia,serif;margin:2rem auto;max-width:42rem;line-height:1.6;color:#1d1a14}pre{white-space:pre-wrap;font-family:inherit;font-size:0.95rem}"
  const pre = win.document.createElement("pre")
  pre.textContent = plainText
  win.document.head.appendChild(style)
  win.document.body.appendChild(pre)
  win.focus()
  win.print()
}

function downloadPage(plainText: string, filename: string) {
  const blob = new Blob([plainText], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function FinalPagePanel() {
  const { state, getPlaytimeSeconds } = useGame()
  const exportedAt = new Date()
  const page = buildFinalPage({
    playerName: state.playerName || null,
    completedEndingId: state.completedEndingId,
    endingHistory: state.endingHistory,
    flags: state.flags,
    inventory: state.inventory,
    discoveredZones: state.discoveredZones,
    cluesFound: state.cluesFound,
    journalEntries: state.journalEntries,
    playtimeSeconds: getPlaytimeSeconds(),
    totalMoves: state.totalMoves,
    exportedAt,
  })
  const filename = finalPageFilename(exportedAt)

  return (
    <section aria-labelledby="final-page-title" className="flex flex-col gap-4" data-final-page>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">{page.subtitle}</p>
        <h3 id="final-page-title" className="mt-1 font-serif text-lg font-semibold text-primary">{page.title}</h3>
        <ul className="mt-2 flex flex-col gap-0.5 text-xs text-accent-foreground/80">
          {page.meta.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </div>

      <div className="rounded-lg border border-primary/15 bg-primary/5 p-4">
        <p className="text-[10px] font-bold uppercase tracking-widest text-primary-readable">Parcours</p>
        <dl className="mt-2 grid grid-cols-2 gap-2 text-xs text-accent-foreground/80">
          {page.stats.map((line) => {
            const [label, value] = line.split(" : ")
            return (
              <div key={line}>
                <dt className="text-[10px] uppercase tracking-wider text-primary-readable">{label}</dt>
                <dd className="mt-0.5 font-serif text-sm text-primary-readable">{value}</dd>
              </div>
            )
          })}
        </dl>
      </div>

      {page.sections.map((section) => (
        <section key={section.title} className="rounded-lg border border-primary/15 bg-primary/5 p-4">
          <h4 className="font-serif text-sm font-semibold text-primary">{section.title}</h4>
          <div className="mt-2 flex flex-col gap-2 text-sm leading-relaxed text-accent-foreground/80">
            {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </section>
      ))}

      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => printPage(page.plainText)}
          className="min-h-11 flex-1 rounded-lg border border-primary/30 px-4 py-2 text-xs uppercase tracking-widest text-primary-readable transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Imprimer la page finale
        </button>
        <button
          type="button"
          onClick={() => downloadPage(page.plainText, filename)}
          className="min-h-11 flex-1 rounded-lg border border-primary/30 px-4 py-2 text-xs uppercase tracking-widest text-primary-readable transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Exporter la page finale en texte
        </button>
      </div>
      <p className="text-[11px] leading-relaxed text-accent-foreground/65">
        L&apos;export produit un fichier texte local, sans envoi sur le réseau. L&apos;impression ouvre une fenêtre séparée.
      </p>
    </section>
  )
}
