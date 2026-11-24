/*
 * Card — shadcn/ui restyled with @neon/tokens.
 * Our changes to the library file: surface.card with the card shadow (a hairline in dark) instead of a translucent ring;
 * padding and radius from the density (card.padding, card.radius); title semibold; description and footer in roles;
 * variants `outlined` and `filled`, the mockups' field-filled blocks (decision 011); `as` for a section and a heading;
 * `glass`, the client's blocks (decision 036): the card fill at 80 % (`surface.glass`) over a backdrop blur
 * (`blur.glass`), so the background lines show faintly, with the card's radius, padding and hairline.
 */
import * as React from "react"
import { cn } from "cn"

const cardVariants = {
  default:
    "overflow-hidden rounded-(--nb-card-radius) bg-surface-card text-sm shadow-card [--card-spacing:var(--nb-card-padding)]",
  outlined:
    "rounded-(--nb-field-radius) border-(length:--nb-field-border-width) border-(color:--nb-field-border) bg-(--nb-field-bg) [--card-spacing:var(--nb-option-p)]",
  filled: "rounded-(--nb-field-radius) bg-(--nb-field-bg) [--card-spacing:var(--nb-option-p)]",
  glass:
    "overflow-hidden rounded-(--nb-card-radius) bg-surface-glass text-sm shadow-card backdrop-blur-glass [--card-spacing:var(--nb-card-padding)]",
}

function Card({
  className,
  as: Tag = "div",
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & { as?: "div" | "section"; variant?: keyof typeof cardVariants }) {
  return (
    <Tag
      data-slot="card"
      className={cn(
        "group/card flex flex-col gap-(--card-spacing) py-(--card-spacing) text-fg-primary has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 *:[img:first-child]:rounded-t-(--nb-card-radius) *:[img:last-child]:rounded-b-(--nb-card-radius)",
        cardVariants[variant],
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-start gap-1 px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, as: Tag = "div", ...props }: React.ComponentProps<"div"> & { as?: "div" | "h2" | "h3" }) {
  return (
    <Tag
      data-slot="card-title"
      className={cn(
        "text-base font-semibold",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-fg-secondary", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-(--card-spacing)", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center border-t border-line-subtle bg-surface-inset p-(--card-spacing)",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
