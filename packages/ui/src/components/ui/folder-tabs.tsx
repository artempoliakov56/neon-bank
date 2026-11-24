/*
 * FolderTabs — ours, not a shadcn file (decision 036): the sections of a page as folder tabs standing on the card
 * they switch. The chosen tab has the card's fill and joins the card below it (a strip of the card's fill covers the
 * hairline between them); the others sit behind, on the panel fill, in secondary text. Each tab is a page with its
 * own address, so they are links with `aria-current="page"`, inside a `nav`, not an ARIA tablist: Back, a new tab
 * and a copied link all work. `onNavigate` takes a plain click over (an app that moves without loading).
 * The tabs start at the card's padding, so the card's rounded corner stays whole and the labels line up with what
 * the card holds. A count beside a label is said in words to a screen reader (`countLabel`).
 */
import type { MouseEvent } from "react"
import { cn } from "cn"

type FolderTab = {
  href: string
  label: string
  current: boolean
  /** A number beside the label, e.g. how many wait for a decision; hidden when 0 or absent. */
  count?: number
  /** What the count means, for a screen reader: «3 need a decision». */
  countLabel?: string
}

function FolderTabs({ label, items, onNavigate, className }: {
  label: string
  items: FolderTab[]
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void
  className?: string
}) {
  return (
    <nav aria-label={label} data-slot="folder-tabs" className={cn("relative z-10 flex items-end gap-1 px-(--nb-block-p)", className)}>
      {items.map((tab) => (
        <a
          key={tab.href}
          href={tab.href}
          onClick={onNavigate}
          aria-current={tab.current ? "page" : undefined}
          data-current={tab.current || undefined}
          className={cn(
            "relative flex h-(--nb-control-h) items-center gap-1.5 rounded-t-(--nb-radius-control) px-(--nb-control-px) text-sm font-semibold whitespace-nowrap outline-none focus-visible:z-10 focus-visible:focus-ring",
            tab.current
              ? "bg-surface-card text-fg-primary shadow-card after:absolute after:inset-x-0 after:-bottom-1 after:h-2 after:bg-surface-card"
              : "bg-surface-panel text-fg-secondary hover:wash-hover"
          )}
        >
          {tab.label}
          {tab.count ? (
            <span aria-label={tab.countLabel} className="relative z-10 rounded-full bg-warning-fill px-1.5 text-xs text-warning-on-fill tabular-nums">
              {tab.count}
            </span>
          ) : null}
        </a>
      ))}
    </nav>
  )
}

export { FolderTabs, type FolderTab }
