/*
 * The back-office's bar on every page (decisions 022, 035): the product, its sections, who is signed in. Before it,
 * a line of small grey text said the same. A one-item navigation was taken out at the owner's word (022); with
 * Alerts (035) there are two places, so the bar holds them again: Applications and Alerts, the current one marked,
 * Alerts with how many wait for a decision.
 */
import { needsDecision } from "@neon/case"
import { OPERATORS } from "@neon/case/examples"
import { follow } from "./navigation.ts"
import { useAccounts } from "./prototype.tsx"

/** The queue as it was left (its filter, search, order and page), kept for the tab by the queue screen. */
export function queueLink() {
  try {
    return sessionStorage.getItem("nb-backoffice-queue") || "?"
  } catch {
    return "?"
  }
}

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2)

export function AppBar({ section = "applications" }: { section?: "applications" | "alerts" }) {
  const operator = OPERATORS[0]!
  const { accounts } = useAccounts()
  const waiting = accounts.flatMap((a) => a.reviews).filter(needsDecision).length
  const link = (current: boolean) =>
    "flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-semibold outline-none focus-visible:focus-ring hover:wash-hover " +
    (current ? "bg-action-selected text-fg-primary" : "text-fg-secondary")
  return (
    <div data-density="s" className="flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-1.5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
        <p className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="text-sm font-bold tracking-[0.2em]">NEON BANK</span>
          <span className="text-xs text-fg-secondary">Back Office</span>
        </p>
        <nav aria-label="Sections" className="flex gap-1">
          <a href={queueLink()} onClick={follow} aria-current={section === "applications" ? "page" : undefined} className={link(section === "applications")}>Applications</a>
          <a href="?alerts" onClick={follow} aria-current={section === "alerts" ? "page" : undefined} className={link(section === "alerts")}>
            Alerts
            {waiting > 0 && <span aria-label={`${waiting} need a decision`} className="rounded-full bg-warning-fill px-1.5 text-xs text-warning-on-fill tabular-nums">{waiting}</span>}
          </a>
        </nav>
      </div>
      <p className="flex items-center gap-2 text-sm">
        <span aria-hidden className="flex size-7 items-center justify-center rounded-full bg-tag-fill text-xs font-semibold text-tag-on-fill">
          {initials(operator.name)}
        </span>
        <span className="flex flex-col leading-tight">
          <span className="sr-only">Signed in as </span>
          <span className="font-semibold">{operator.name}</span>
          <span className="text-xs text-fg-secondary tabular-nums">{operator.id}</span>
        </span>
      </p>
    </div>
  )
}
