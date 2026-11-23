/*
 * DetailList — what was given, as label over value: the client's «Check Your Details», the operator's view of the
 * same data. A real <dl>; the value's size comes from the density; an empty value is a dash.
 * `inline`: label beside value, small, for details under something else (a timeline's event, decision 022).
 */
import type { ReactNode } from "react"
import { cn } from "cn"

type Detail = [label: string, value: ReactNode]

function DetailList({ items, inline = false, className }: { items: Detail[]; inline?: boolean; className?: string }) {
  if (inline) {
    return (
      <dl data-slot="detail-list" className={cn("grid grid-cols-[minmax(0,auto)_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm", className)}>
        {items.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-fg-secondary">{label}</dt>
            <dd className="min-w-0 break-words">{value || "—"}</dd>
          </div>
        ))}
      </dl>
    )
  }
  return (
    <dl data-slot="detail-list" className={cn("flex flex-col gap-2", className)}>
      {items.map(([label, value]) => (
        <div key={label} className="flex flex-col">
          <dt className="text-sm text-fg-secondary">{label}</dt>
          <dd className="text-(length:--nb-field-text) leading-6 break-words">{value || "—"}</dd>
        </div>
      ))}
    </dl>
  )
}

export { DetailList }
export type { Detail }
