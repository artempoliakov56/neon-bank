/*
 * Segmented — ours, not a shadcn file (decision 032): one choice of a few, side by side, as filters on a list
 * (History: All · Money In · Money Out · Card). Base UI ToggleGroup with one value; the chosen one is lavender
 * (`action.primary`, as a primary button), the rest the tag's neutral fill. Arrow keys move between them.
 */
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup } from "@base-ui/react/toggle-group"
import { cn } from "cn"

function Segmented<T extends string>({ label, items, value, onValueChange, className }: {
  label: string
  items: { value: T; label: string }[]
  value: T
  onValueChange: (value: T) => void
  className?: string
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      onValueChange={(v) => { if (v[0]) onValueChange(v[0] as T) }}
      data-slot="segmented"
      className={cn("flex flex-wrap gap-2", className)}
    >
      {items.map((item) => (
        <Toggle
          key={item.value}
          value={item.value}
          className={cn(
            "h-8 rounded-full px-3 text-sm font-semibold whitespace-nowrap outline-none focus-visible:focus-ring",
            "bg-tag-fill text-tag-on-fill hover:wash-hover",
            "data-[pressed]:bg-action-primary data-[pressed]:text-action-on-primary data-[pressed]:hover:wash-fill-hover"
          )}
        >
          {item.label}
        </Toggle>
      ))}
    </ToggleGroup>
  )
}

export { Segmented }
