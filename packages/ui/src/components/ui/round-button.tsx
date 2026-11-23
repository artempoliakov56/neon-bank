/*
 * RoundButton — an icon-only button with a small face and a 44 px target: the mockups' back arrow in a thin ring
 * (`ring`), a bare icon on a camera bar (`plain`), or a 24 px icon in the colour its place gives it (`icon`: the
 * recipients' lime star, decision 027). It takes the space of its 24 px face in the layout. The label
 * is required: the icon is all it shows.
 */
import type { ReactNode } from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cn } from "cn"

function RoundButton({ label, variant = "ring", children, className, ...props }: Omit<ButtonPrimitive.Props, "children" | "className"> & {
  label: string
  variant?: "ring" | "plain" | "icon"
  children: ReactNode
  className?: string
}) {
  return (
    <ButtonPrimitive
      data-slot="round-button"
      aria-label={label}
      className={cn("group/round -m-2.5 flex size-11 shrink-0 items-center justify-center rounded-full outline-none focus-visible:focus-ring", className)}
      {...props}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-full group-hover/round:wash-hover group-active/round:wash-pressed",
          variant === "icon" ? "size-8 [&_svg]:size-6" : "text-fg-primary",
          variant === "ring" ? "size-6 ring-1 ring-line-input ring-inset [&_svg]:size-6" : variant === "plain" ? "size-8 [&_svg]:size-8" : ""
        )}
      >
        {children}
      </span>
    </ButtonPrimitive>
  )
}

export { RoundButton }
