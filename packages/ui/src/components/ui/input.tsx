/*
 * Input — shadcn/ui (Base UI Input) restyled with @neon/tokens.
 * Our changes to the library file:
 *   - a box around the input (data-slot="input") carries the edge, so a leading icon sits inside the field;
 *     edge by state (rest → valid → active → error) lives in index.css, where the order of the rules is the meaning;
 *   - sizes from the density; 16 px text in the touch density (iOS zooms into smaller inputs) — decision 003;
 *   - `valid`: the value is accepted (lime edge in dark, green in light) — decision 004; error is `aria-invalid`;
 *   - lime icon and caret, as in the mockups; disabled is one grey, never opacity.
 */
import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

type InputProps = React.ComponentProps<"input"> & {
  /** Leading icon (Lucide), drawn in the brand accent. */
  icon?: React.ReactNode
  /** The value is accepted. Ignored while the field shows an error. */
  valid?: boolean
}

function Input({ className, type, icon, valid, ...props }: InputProps) {
  return (
    <div
      data-slot="input"
      data-valid={valid || undefined}
      className={cn(
        "flex h-(--nb-field-height) w-full min-w-0 items-center gap-2 px-(--nb-field-padding-x)",
        "rounded-(--nb-field-radius) border-(length:--nb-field-border-width) bg-(--nb-field-bg) transition-colors",
        className
      )}
    >
      {icon && (
        <span aria-hidden className="flex shrink-0 text-(color:--nb-field-icon) [&_svg]:size-4">
          {icon}
        </span>
      )}
      <InputPrimitive
        type={type}
        className={cn(
          "h-full w-full min-w-0 bg-transparent outline-none",
          "text-(length:--nb-field-text) text-(color:--nb-field-fg) caret-(--nb-field-caret)",
          "placeholder:text-(color:--nb-field-placeholder)",
          "disabled:cursor-not-allowed disabled:text-(color:--nb-button-disabled-fg)",
          "file:inline-flex file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-fg-primary"
        )}
        {...props}
      />
    </div>
  )
}

export { Input }
export type { InputProps }
