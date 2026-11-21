/*
 * Checkbox — shadcn/ui (Base UI Checkbox) restyled with @neon/tokens.
 * Our changes to the library file: 20 px box with a 1.5 px edge in `border.control` (visible in both themes, 3:1);
 * checked fill is the action colour (lavender) with dark ink; the shared focus ring; disabled is one grey, never
 * opacity; the 12 px touch area around the box is kept from the library.
 */
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"
import { CheckIcon } from "lucide-react"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-5 shrink-0 items-center justify-center rounded-sm border-[1.5px] border-(color:--nb-checkbox-border) bg-transparent outline-none transition-colors",
        "after:absolute after:-inset-3",
        "focus-visible:focus-ring",
        "data-checked:border-(color:--nb-checkbox-checked) data-checked:bg-(--nb-checkbox-checked) data-checked:text-(color:--nb-checkbox-mark)",
        "aria-invalid:border-(color:--nb-field-border-error)",
        "data-disabled:cursor-not-allowed data-disabled:border-transparent data-disabled:bg-(--nb-button-disabled-bg) data-disabled:text-(color:--nb-button-disabled-fg)",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
