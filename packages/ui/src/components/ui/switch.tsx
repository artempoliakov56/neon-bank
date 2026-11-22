/*
 * Switch — Base UI Switch, as the mockups' `toggle` (screen 2.2.1): a 52 × 32 pill, white thumb; the track is lime
 * when on (olive in light) and the control edge colour when off. Ours, not a shadcn file. Disabled is one grey,
 * never opacity; the shared focus ring.
 */
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"
import { cn } from "cn"

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "relative inline-flex h-8 w-13 shrink-0 items-center rounded-full bg-(--nb-switch-track) p-0.5 outline-none transition-colors",
        "data-checked:bg-(--nb-switch-track-on) focus-visible:focus-ring",
        "data-disabled:cursor-not-allowed data-disabled:bg-(--nb-button-disabled-bg)",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="block size-7 rounded-full bg-(--nb-switch-thumb) shadow-card transition-transform data-checked:translate-x-5"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
