/*
 * RadioList — a short choice of one, drawn as the checkbox: a 16 px round box on the control edge, lime (olive in
 * light) when chosen. In a row by default, as Approve / Reject under a document. ChoiceCard is for options that need
 * an explanation. shadcn/ui's radio-group on Base UI, restyled; the label is the target, arrow keys move the choice.
 * Disabled is the kit's one grey, the chosen dot still visible.
 */
import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { cn } from "cn"

function RadioList({ items, value, onValueChange, disabled, className, ...aria }: {
  items: { value: string; label: string }[]
  value: string | null
  onValueChange: (value: string) => void
  disabled?: boolean
  className?: string
  "aria-label": string
}) {
  return (
    <RadioGroup
      data-slot="radio-list"
      aria-label={aria["aria-label"]}
      value={value}
      disabled={disabled}
      onValueChange={(next) => onValueChange(next as string)}
      className={cn("flex flex-wrap gap-x-4 gap-y-1", className)}
    >
      {items.map((item) => (
        <label key={item.value} className="flex min-h-8 cursor-pointer items-center gap-2 rounded-(--nb-field-radius) pr-2 text-sm font-semibold hover:wash-hover active:wash-pressed has-data-disabled:cursor-not-allowed has-data-disabled:bg-none has-data-disabled:text-(color:--nb-button-disabled-fg)">
          <RadioPrimitive.Root
            value={item.value}
            data-slot="radio"
            className="flex size-4 shrink-0 items-center justify-center rounded-full border-(length:--nb-field-border-width) border-(color:--nb-checkbox-border) bg-(--nb-checkbox-bg) outline-none focus-visible:focus-ring data-checked:border-(color:--nb-checkbox-checked) data-checked:bg-(--nb-checkbox-checked) data-disabled:border-transparent data-disabled:bg-(--nb-button-disabled-bg)"
          >
            <RadioPrimitive.Indicator className="size-2 rounded-full bg-(--nb-checkbox-mark) data-disabled:bg-(--nb-button-disabled-fg)" />
          </RadioPrimitive.Root>
          {item.label}
        </label>
      ))}
    </RadioGroup>
  )
}

export { RadioList }
