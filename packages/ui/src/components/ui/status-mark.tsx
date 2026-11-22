/*
 * StatusMark — the mockups' 16 px round mark: done (filled, with a check), failed (a cross), working (the spinner),
 * pending (an empty quiet ring). It shows a state and is not a control. Decorative: the state is said in words beside
 * it, visibly or for screen readers (rules, section 3).
 */
import { cn } from "cn"
import { CheckIcon, CloseIcon } from "./icons"
import { Spinner } from "./spinner"

type Status = "done" | "failed" | "working" | "pending"

function StatusMark({ status, className }: { status: Status; className?: string }) {
  if (status === "working") return <Spinner className={className} />
  const base = cn("size-4 shrink-0 rounded-full", className)
  if (status === "done")
    return <CheckIcon aria-hidden data-slot="status-mark" className={cn(base, "bg-(--nb-mark-done) text-(color:--nb-mark-done-ink)")} />
  if (status === "failed")
    return <CloseIcon aria-hidden data-slot="status-mark" className={cn(base, "bg-(--nb-mark-failed) text-(color:--nb-mark-failed-ink)")} />
  return <span aria-hidden data-slot="status-mark" className={cn(base, "ring-1 ring-(--nb-mark-pending) ring-inset")} />
}

export { StatusMark }
export type { Status }
