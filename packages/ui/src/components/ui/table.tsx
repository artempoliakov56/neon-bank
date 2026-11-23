/*
 * Table — shadcn/ui's Table restyled with @neon/tokens (decision 020). Our changes to the library file:
 *   - a real <table> in a wrapper that scrolls sideways inside itself, never the page (rules, section 5);
 *   - rows on `border.subtle` lines, the header in the secondary text at caption size, no zebra;
 *   - the header row as tall as a control of the block's density (`--nb-control-h`; S in the back-office, 013);
 *   - a row that opens something is a link in its first cell, stretched over the row (`TableRowLink`), so the whole
 *     row is a target and Tab stops once per row; hover is the kit's wash, the focus ring goes round the row;
 *   - `TableSort`: a header that sorts is a button with the direction in `aria-sort` and an arrow beside its words.
 */
import type { ComponentProps, ReactNode } from "react"
import { cn } from "cn"
import { ChevronDownIcon } from "./icons"

function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto">
      <table data-slot="table" className={cn("w-full caption-bottom border-collapse text-sm", className)} {...props} />
    </div>
  )
}

function TableHeader({ className, ...props }: ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b [&_tr]:border-line-subtle", className)} {...props} />
}

function TableBody({ className, ...props }: ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />
}

function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "relative border-b border-line-subtle transition-colors",
        // A row with a link: the wash on hover, the ring round the row when its link has the focus.
        "has-[[data-slot=table-row-link]]:hover:wash-hover has-[[data-slot=table-row-link]:focus-visible]:focus-ring has-[[data-slot=table-row-link]:focus-visible]:-outline-offset-2",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn("h-(--nb-control-h) px-3 text-left align-middle text-xs font-semibold whitespace-nowrap text-fg-secondary", className)}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("px-3 py-2.5 align-top", className)} {...props} />
}

function TableCaption({ className, ...props }: ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("mt-3 text-sm text-fg-secondary", className)} {...props} />
}

/** The link that opens a row: in the first cell, its target stretched over the whole row. */
function TableRowLink({ className, ...props }: ComponentProps<"a">) {
  return (
    <a
      data-slot="table-row-link"
      className={cn("font-semibold text-fg-primary outline-none after:absolute after:inset-0 hover:underline", className)}
      {...props}
    />
  )
}

/** A header that sorts: a button inside the <th>; `direction` is the column's order now, or none. */
function TableSort({ direction, onSort, children, className, ...props }: Omit<ComponentProps<"th">, "children"> & {
  direction: "ascending" | "descending" | null
  onSort: () => void
  children: ReactNode
}) {
  return (
    <TableHead aria-sort={direction ?? "none"} className={className} {...props}>
      <button
        type="button"
        data-slot="table-sort"
        onClick={onSort}
        className="-mx-1 inline-flex items-center gap-1 rounded-(--nb-radius-sm) px-1 outline-none hover:text-fg-primary focus-visible:focus-ring"
      >
        {children}
        <ChevronDownIcon
          aria-hidden
          className={cn("size-4 transition-transform", direction === "ascending" && "rotate-180", direction === null && "invisible")}
        />
      </button>
    </TableHead>
  )
}

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCaption, TableRowLink, TableSort }
