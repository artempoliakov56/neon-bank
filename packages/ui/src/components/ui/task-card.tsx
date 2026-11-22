/*
 * TaskCard — one part of a multi-part task, as the mockups' option cards on the verification and personal data
 * screens (2.1.1, 2.7.1, 2.9.1, 2.14.1): a field-filled card with a quiet edge, a 40 px icon, a title and a line under
 * it, a round mark at the top right, and the card's action at the bottom. Done: the edge and the mark turn lime and
 * the action becomes secondary («Retake», «Edit»). Ours, not a shadcn file. Not a button itself: the action inside
 * is, so the card reads as a group with a status.
 */
import type { ReactNode } from "react"
import { cn } from "cn"
import { CheckIcon } from "./icons"

function TaskCard({ icon, title, description, done, action, className }: {
  icon: ReactNode
  title: string
  description: string
  done: boolean
  /** The card's button. */
  action: ReactNode
  className?: string
}) {
  return (
    <section
      data-slot="task-card"
      data-done={done || undefined}
      aria-label={`${title}${done ? ", done" : ""}`}
      className={cn(
        "flex flex-col gap-4 p-4",
        "rounded-(--nb-field-radius) border-(length:--nb-field-border-width) border-(color:--nb-field-border) bg-(--nb-field-bg)",
        "data-done:border-(color:--nb-choice-border-checked)",
        className
      )}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <span aria-hidden className="flex text-fg-primary [&_svg]:size-10">{icon}</span>
          {done ? (
            <CheckIcon aria-hidden className="size-4 shrink-0 rounded-full bg-(--nb-checkbox-checked) text-(color:--nb-checkbox-mark)" />
          ) : (
            <span aria-hidden className="size-4 shrink-0 rounded-full ring-1 ring-line-input ring-inset" />
          )}
        </div>
        <div className="flex flex-col">
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-sm text-fg-secondary">{description}</p>
        </div>
      </div>
      {action}
    </section>
  )
}

export { TaskCard }
