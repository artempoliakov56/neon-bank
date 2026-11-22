/*
 * Select — Base UI Select, drawn as a NEON BANK field (the mockups' `txt_input` dropdown, screens 2.10.x, 2.11.1).
 * Ours, not a shadcn file:
 *   - the trigger is a field: same height, fill, radius and edges by state as Input (rest → valid → open → error, in
 *     index.css); a chevron at the end turns over while the list is open;
 *   - named by a floating label, as a field without an icon: on the value's place while empty, a 12/16 caption over
 *     the value once chosen;
 *   - the list is a popover under the field, rows as tall as a button (48 in L), the chosen row marked with a lime
 *     check; it never covers the field (`alignItemWithTrigger={false}`).
 */
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "cn"
import { CheckIcon, ChevronDownIcon } from "./icons"

type SelectItem = { value: string; label: string }

type SelectProps = {
  id?: string
  /** Floating label; also the accessible name. */
  label: string
  items: SelectItem[]
  value: string | null
  onValueChange: (value: string) => void
  /** The value is accepted (lime edge). */
  valid?: boolean
  invalid?: boolean
  disabled?: boolean
  className?: string
  "aria-describedby"?: string
}

function Select({ id, label, items, value, onValueChange, valid, invalid, disabled, className, ...aria }: SelectProps) {
  const chosen = value !== null && value !== ""
  return (
    <SelectPrimitive.Root
      items={items}
      value={value}
      onValueChange={(v) => v !== null && onValueChange(v as string)}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        id={id}
        data-slot="select-trigger"
        data-valid={(valid && !invalid) || undefined}
        aria-invalid={invalid || undefined}
        aria-label={label}
        aria-describedby={aria["aria-describedby"]}
        className={cn(
          "flex h-(--nb-field-height) w-full min-w-0 items-center gap-2 px-(--nb-field-padding-x) text-left",
          "rounded-(--nb-field-radius) border-(length:--nb-field-border-width) bg-(--nb-field-bg) outline-none transition-colors",
          "data-disabled:cursor-not-allowed",
          className
        )}
      >
        <span className="flex min-w-0 flex-1 flex-col justify-center gap-(--nb-field-float-gap)">
          <span
            data-slot="select-label"
            className={cn(
              "truncate",
              chosen
                ? "text-xs leading-(--nb-field-float-label) text-fg-secondary"
                : "text-(length:--nb-field-text) text-(color:--nb-field-placeholder)"
            )}
          >
            {label}
          </span>
          {chosen && (
            <SelectPrimitive.Value className="truncate text-(length:--nb-field-text) leading-(--nb-field-float-value) text-(color:--nb-field-fg)" />
          )}
        </span>
        <SelectPrimitive.Icon className="flex shrink-0 text-fg-primary transition-transform data-popup-open:rotate-180">
          <ChevronDownIcon className="size-6" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner sideOffset={4} alignItemWithTrigger={false} className="z-50 outline-none">
          <SelectPrimitive.Popup
            data-slot="select-popup"
            className={cn(
              "max-h-[min(var(--available-height),22rem)] min-w-(--anchor-width) overflow-y-auto py-1 outline-none",
              "rounded-(--nb-field-radius) bg-(--nb-popover-bg) text-fg-primary shadow-popover",
              "origin-(--transform-origin) transition-[opacity,scale] duration-100 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0"
            )}
          >
            <SelectPrimitive.List>
              {items.map((item) => (
                <SelectPrimitive.Item
                  key={item.value}
                  value={item.value}
                  className="flex h-(--nb-control-h) cursor-default items-center justify-between gap-2 px-(--nb-field-padding-x) text-(length:--nb-field-text) outline-none select-none data-highlighted:wash-hover"
                >
                  <SelectPrimitive.ItemText>{item.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="flex text-brand-strong">
                    <CheckIcon className="size-6" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export { Select }
export type { SelectItem, SelectProps }
