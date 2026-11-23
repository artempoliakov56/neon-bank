/*
 * EmptyState — ours, not a shadcn file (decision 022): a place that has nothing to show, or could not show it,
 * says so in the middle of where the content would be: a round mark, a title, what to do, the actions. The tone is
 * the mark's: neutral (nothing here yet, nothing matches) or error (it did not load); the title says it in words.
 * Before it, an error was a strip on an empty page (the owner: «looks bad»).
 */
import type { ReactNode } from "react"
import { cn } from "cn"
import { InfoIcon, SearchIcon } from "./icons"
import { StatusMark } from "./status-mark"

type Tone = "neutral" | "search" | "error"

function Mark({ tone }: { tone: Tone }) {
  if (tone === "error") return <StatusMark status="failed" className="size-6" />
  const Icon = tone === "search" ? SearchIcon : InfoIcon
  return <Icon aria-hidden className="size-6 text-fg-secondary" />
}

function EmptyState({ tone = "neutral", title, children, actions, role, className }: {
  tone?: Tone
  title: string
  children?: ReactNode
  actions?: ReactNode
  /** «alert» for an error that just happened. */
  role?: "alert"
  className?: string
}) {
  return (
    <div role={role} data-slot="empty-state" data-tone={tone} className={cn("mx-auto flex w-full max-w-120 flex-col items-center gap-3 px-(--nb-block-p) py-10 text-center", className)}>
      <span aria-hidden className={cn("flex size-12 items-center justify-center rounded-full", tone === "error" ? "bg-error-fill" : "bg-surface-inset")}>
        <Mark tone={tone} />
      </span>
      <h2 className="text-base font-semibold wrap-anywhere">{title}</h2>
      {children && <div className="text-sm text-fg-secondary">{children}</div>}
      {actions && <div className="flex flex-wrap justify-center gap-2 pt-1">{actions}</div>}
    </div>
  )
}

export { EmptyState }
export type { Tone as EmptyStateTone }
