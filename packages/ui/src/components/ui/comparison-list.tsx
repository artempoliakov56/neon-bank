/*
 * ComparisonList — two sources of the same details side by side, e.g. what the client typed and what was read from
 * the document. A difference is said with a word and a mark, never colour alone (rules, section 3). Ours, not a
 * shadcn file. A real <dl>, not a table: in a narrow block (under 28rem) the two values stand one under the other,
 * each with the name of its source. `collapseSame` shows a value both sources agree on once, in one line: only a
 * difference takes room (decision 015).
 */
import { cn } from "cn"
import { StatusMark } from "./status-mark"

/** `alert`: a warning the values themselves call for, e.g. «Under 18»: said in words beside a red mark (shown by `collapseSame`, the only list that uses it so far). */
type Comparison = { label: string; value: string; reference: string; differs: boolean; alert?: string }

const GRID = "grid gap-x-4 gap-y-1 @md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_minmax(0,3fr)]"

function ComparisonList({ sources, items, collapseSame, className }: {
  /** The names of the two sources, e.g. ["Typed by client", "Read from document"]. */
  sources: [value: string, reference: string]
  items: Comparison[]
  /** One value where the two agree, both where they differ. */
  collapseSame?: boolean
  className?: string
}) {
  if (collapseSame) {
    return (
      <dl data-slot="comparison-list" className={cn("flex flex-col", className)}>
        {items.map(({ label, value, reference, differs, alert }) => (
          <div key={label} data-differs={differs || undefined} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-2 border-b border-line-subtle py-1 text-sm last:border-b-0">
            <dt className="flex min-w-0 flex-wrap content-start items-center gap-x-2 text-fg-secondary">
              {label}
              {differs && (
                <span className="inline-flex items-center gap-1 font-semibold text-error-text">
                  <StatusMark status="failed" />
                  Differs
                </span>
              )}
              {alert && (
                <span className="inline-flex items-center gap-1 font-semibold text-error-text">
                  <StatusMark status="failed" />
                  {alert}
                </span>
              )}
            </dt>
            <dd className="min-w-0 wrap-anywhere">
              {differs
                ? [value, reference].map((text, i) => (
                    <span key={i} className="block font-semibold">
                      <span className="mr-2 text-xs font-normal text-fg-secondary">{sources[i]}:</span>
                      {text || "—"}
                    </span>
                  ))
                : value || "—"}
            </dd>
          </div>
        ))}
      </dl>
    )
  }
  return (
    <div data-slot="comparison-list" className={cn("@container", className)}>
      <div aria-hidden className={cn(GRID, "hidden border-b border-line-subtle pb-2 text-xs font-semibold text-fg-secondary @md:grid")}>
        <span />
        <span>{sources[0]}</span>
        <span>{sources[1]}</span>
      </div>
      <dl className="flex flex-col">
        {items.map(({ label, value, reference, differs }) => (
          <div key={label} data-differs={differs || undefined} className={cn(GRID, "border-b border-line-subtle py-2 text-sm last:border-b-0")}>
            <dt className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-fg-secondary">
              {label}
              {differs && (
                <span className="inline-flex items-center gap-1 font-semibold text-error-text">
                  <StatusMark status="failed" />
                  Differs
                </span>
              )}
            </dt>
            {[value, reference].map((text, i) => (
              <dd key={i} className={cn("min-w-0 wrap-anywhere", differs && "font-semibold")}>
                <span className="mr-2 text-xs font-normal text-fg-secondary @md:sr-only">{sources[i]}:</span>
                {text || "—"}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </div>
  )
}

export { ComparisonList }
export type { Comparison }
