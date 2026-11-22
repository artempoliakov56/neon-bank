/*
 * Thumbnail — a small picture that grows in place when pressed and shrinks when pressed again: every piece of
 * evidence stays on the page, nothing covers what it is compared with (decision 015). Ours, on Base UI Button.
 * The picture is the child; the label names it, `aria-expanded` says whether it is large.
 */
import type { ReactNode } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cn } from "cn"

function Thumbnail({ label, expanded, onExpandedChange, children, className }: {
  label: string
  expanded: boolean
  onExpandedChange: (expanded: boolean) => void
  children: ReactNode
  /** The size at rest and large is the screen's: `data-expanded` is set while large. */
  className?: string
}) {
  return (
    <ButtonPrimitive
      data-slot="thumbnail"
      data-expanded={expanded || undefined}
      aria-label={label}
      aria-expanded={expanded}
      onClick={() => onExpandedChange(!expanded)}
      className={cn(
        "relative block min-w-0 cursor-zoom-in overflow-hidden rounded-(--nb-field-radius) outline-none focus-visible:focus-ring data-expanded:cursor-zoom-out",
        // A wash of its own layer: a background would lie under the picture.
        "after:absolute after:inset-0 hover:after:wash-hover active:after:wash-pressed",
        className
      )}
    >
      {children}
    </ButtonPrimitive>
  )
}

export { Thumbnail }
