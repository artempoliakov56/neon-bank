/*
 * Textarea — shadcn/ui's textarea as a NEON BANK field: the field's fill, radius and edges by state (the box is
 * `data-slot="input"`, so index.css gives rest → active → error in the same order as Input). It names itself by its
 * placeholder and `aria-label`, or by a FieldLabel outside: a note has no one line to float a label in.
 */
import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <div
      data-slot="input"
      className={cn(
        "flex w-full min-w-0 overflow-hidden rounded-(--nb-field-radius) border-(length:--nb-field-border-width) bg-(--nb-field-bg) transition-colors",
        className
      )}
    >
      <textarea
        data-slot="textarea"
        className="field-sizing-content min-h-14 w-full min-w-0 resize-none bg-transparent px-(--nb-field-padding-x) py-2 text-(length:--nb-field-text) text-(color:--nb-field-fg) caret-(--nb-field-caret) outline-none placeholder:text-(color:--nb-field-placeholder)"
        {...props}
      />
    </div>
  )
}

export { Textarea }
