/*
 * Skeleton — shadcn/ui's Skeleton restyled with @neon/tokens (decision 019): the `surface.skeleton` fill instead of
 * `bg-accent`, the kit's small radius; it pulses only for those who allow motion (the kit's reduced-motion rule stops
 * every [data-slot] animation). A picture of what is coming, so it is hidden from screen readers: the block that
 * holds it says «Loading…» once.
 */
import type { ComponentProps } from "react"
import { cn } from "cn"

function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return <div aria-hidden data-slot="skeleton" className={cn("rounded-(--nb-radius-sm) bg-surface-skeleton motion-safe:animate-pulse", className)} {...props} />
}

export { Skeleton }
