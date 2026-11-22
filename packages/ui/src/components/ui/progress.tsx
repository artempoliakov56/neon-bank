/*
 * Progress — shadcn/ui (Base UI Progress) restyled with @neon/tokens.
 * Our changes to the library file: an 8 px pill as in the mockups (decision 008); the track is the quiet edge colour
 * (`progress.track`, #4D4D4D in dark), the bar is lime (`step.done`, the
 * brand accent for «done», decision 004), as under the password field and in the step bar of the mockups; the
 * label and value parts are left to the screen.
 */
import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cn } from "cn"

function Progress({ className, value, ...props }: ProgressPrimitive.Root.Props) {
  return (
    <ProgressPrimitive.Root value={value} data-slot="progress" className={cn("w-full", className)} {...props}>
      <ProgressPrimitive.Track data-slot="progress-track" className="h-2 w-full overflow-hidden rounded-full bg-(--nb-progress-track)">
        <ProgressPrimitive.Indicator data-slot="progress-indicator" className="h-full rounded-full bg-(--nb-step-done) transition-[width]" />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

export { Progress }
