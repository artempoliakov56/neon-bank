/*
 * ListRow — ours, not a shadcn file (decision 023): one line of a list, as the mockups' activities and contacts
 * (3.1.1, 3.6.1): a 44 px mark at the start, a title of 16 semibold and a line of 14 under it, and what belongs at the
 * end (an amount). A control of its own (a star) is `action`, beside the row's button, not inside it. A row that
 * opens something is a button over its whole width; one that only shows is not.
 * Rows sit in a `List`, which draws the hairlines between them.
 */
import type { ComponentProps, ReactNode } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cn } from "cn"

function List({ className, ...props }: ComponentProps<"ul">) {
  return <ul data-slot="list" className={cn("flex flex-col divide-y divide-line-subtle", className)} {...props} />
}

function ListRow({ lead, title, detail, end, action, onClick, label, className }: {
  lead?: ReactNode
  title: ReactNode
  detail?: ReactNode
  end?: ReactNode
  /** A control of its own after the row (a star): outside the row's button, never inside it. */
  action?: ReactNode
  onClick?: () => void
  /** What a screen reader says for a row that opens, when the visible parts read badly in a row. */
  label?: string
  className?: string
}) {
  const inner = (
    <>
      {lead}
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="truncate text-base font-semibold">{title}</span>
        {detail && <span className="truncate text-sm text-fg-secondary">{detail}</span>}
      </span>
      {end && <span className="shrink-0 text-right">{end}</span>}
    </>
  )
  // With an action beside it the row takes what is left (flex-1), never the whole width, or the action is pushed out.
  const row = cn("flex items-center gap-3 py-2", action ? "min-w-0 flex-1" : "w-full")
  return (
    <li data-slot="list-row" className={cn(action && "flex items-center gap-2", className)}>
      {onClick ? (
        <ButtonPrimitive
          onClick={onClick}
          aria-label={label}
          className={cn(row, action ? "-ml-2" : "-mx-2 w-[calc(100%+1rem)]", "rounded-(--nb-radius-control) px-2 outline-none hover:wash-hover active:wash-pressed focus-visible:focus-ring")}
        >
          {inner}
        </ButtonPrimitive>
      ) : (
        <div className={row}>{inner}</div>
      )}
      {action}
    </li>
  )
}

export { List, ListRow }
