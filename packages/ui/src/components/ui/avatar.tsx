/*
 * Avatar — ours, not a shadcn file (decision 023): the round mark that stands for a person, a shop or a top-up.
 * Initials instead of the mockups' photos, which are of real people. 44 px in a list row, as the mockups' contacts;
 * 48 px in the header of Home. The full name is said once by the row beside it, so the mark is decorative unless a
 * `label` is given.
 */
import { cn } from "cn"

function Avatar({ initials, label, size = "md", className }: {
  initials: string
  /** Name it only when nothing beside it says who it is. */
  label?: string
  size?: "md" | "lg"
  className?: string
}) {
  return (
    <span
      data-slot="avatar"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-tag-fill font-semibold text-tag-on-fill select-none",
        size === "md" ? "size-11 text-sm" : "size-12 text-base",
        className
      )}
    >
      {initials}
    </span>
  )
}

export { Avatar }
