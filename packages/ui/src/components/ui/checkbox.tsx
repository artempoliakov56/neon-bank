/*
 * Checkbox — shadcn/ui (Base UI Checkbox) restyled with @neon/tokens.
 * Our changes to the library file: a 16 px box like a small field, as in the mockups (checkbox_icon, decision 008):
 * field fill, 1 px edge in `border.control` (3:1, not the mockups' quiet edge), radius `sm`; checked is lime with a dark mark (olive with a white mark in light, so
 * the state shows on white); the mark is the mockups' own (./icons); the shared focus ring; disabled is one grey,
 * never opacity; a 14 px touch area around the box is kept from the library, so the target is 44 px.
 */
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "cn"
import { CheckIcon } from "./icons"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-sm border-(length:--nb-field-border-width) border-(color:--nb-checkbox-border) bg-(--nb-checkbox-bg) outline-none transition-colors",
        "after:absolute after:-inset-3.5",
        "focus-visible:focus-ring",
        "hover:wash-hover active:wash-pressed data-checked:hover:wash-fill-hover data-checked:active:wash-fill-pressed data-disabled:bg-none",
        "data-checked:border-(color:--nb-checkbox-checked) data-checked:bg-(--nb-checkbox-checked) data-checked:text-(color:--nb-checkbox-mark)",
        "aria-invalid:border-(color:--nb-field-border-error)",
        "data-disabled:cursor-not-allowed data-disabled:border-transparent data-disabled:bg-(--nb-button-disabled-bg) data-disabled:text-(color:--nb-button-disabled-fg)",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-4"
      >
        <CheckIcon />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
