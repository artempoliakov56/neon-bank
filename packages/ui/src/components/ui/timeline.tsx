/*
 * Timeline — ours, not a shadcn file (decision 022): what happened, in order, on one line down the left. Each item
 * has a dot in its tone on the line, a title, a quiet line under it (when, by whom) and its details. The tone is
 * never alone: the title says what happened (rules, section 3). A real <ol>: the order is the meaning.
 */
import type { ComponentProps, ReactNode } from "react"
import { cn } from "cn"

type Tone = "neutral" | "info" | "success" | "warning" | "error"

const DOT: Record<Tone, string> = {
  neutral: "bg-fg-secondary",
  info: "bg-info-text",
  success: "bg-success-text",
  warning: "bg-warning-text",
  error: "bg-error-text",
}

function Timeline({ className, ...props }: ComponentProps<"ol">) {
  return <ol data-slot="timeline" className={cn("flex flex-col", className)} {...props} />
}

function TimelineItem({ tone = "neutral", title, meta, children, className }: { tone?: Tone; title: ReactNode; meta?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <li data-slot="timeline-item" data-tone={tone} className={cn("group/item relative grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3 pb-5 last:pb-0", className)}>
      {/* The line runs from this dot to the next; the last item has none below. */}
      <span aria-hidden className="absolute top-3 bottom-0 left-[calc(0.625rem-0.5px)] w-px bg-line-subtle group-last/item:hidden" />
      <span aria-hidden className={cn("relative mt-1 ml-[0.1875rem] size-3.5 rounded-full ring-4 ring-surface-card", DOT[tone])} />
      <div className="flex min-w-0 flex-col gap-1">
        <span data-slot="timeline-title" className="font-semibold">{title}</span>
        {meta && <span className="text-xs text-fg-secondary tabular-nums">{meta}</span>}
        {children && <div className="pt-1 text-sm">{children}</div>}
      </div>
    </li>
  )
}

export { Timeline, TimelineItem }
export type { Tone as TimelineTone }
