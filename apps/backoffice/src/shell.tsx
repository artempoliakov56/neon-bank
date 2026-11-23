/*
 * The back-office's bar on every page (decision 022): the product, its one section, who is signed in. Before it,
 * a line of small grey text said the same, and the way back to the list was a link in it (the owner: «not user
 * friendly»). The way back is the case's own «All Applications»; a one-item navigation here was taken out at the
 * owner's word.
 */
import { OPERATORS } from "@neon/case/examples"

/** The queue as it was left (its filter, search, order and page), kept for the tab by the queue screen. */
export function queueLink() {
  try {
    return sessionStorage.getItem("nb-backoffice-queue") || "?"
  } catch {
    return "?"
  }
}

const initials = (name: string) => name.split(" ").map((w) => w[0]).join("").slice(0, 2)

export function AppBar() {
  const operator = OPERATORS[0]!
  return (
    <div data-density="s" className="flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-1.5">
      <p className="flex items-baseline gap-2 whitespace-nowrap">
        <span className="text-sm font-bold tracking-[0.2em]">NEON BANK</span>
        <span className="text-xs text-fg-secondary">Back Office</span>
      </p>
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
