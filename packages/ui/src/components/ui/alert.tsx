/*
 * Alert — shadcn/ui's Alert restyled with @neon/tokens (decision 019). Our changes to the library file: a tone
 * instead of «destructive», each on its own fill token (`{tone}.fill`, the badges' fill) with its mark in words'
 * company: a red cross for error, a check for success, the info sign in amber or blue otherwise (never colour alone,
 * rules, section 3); the text stays the primary colour on every fill; one optional action at the end, such as
 * Try Again. A message that stays until the situation changes (rules, section 6). The caller sets `role`: «alert» for
 * an error that just happened, nothing for one that stands on a page.
 */
import type { ComponentProps, ReactNode } from "react"
import { cn } from "cn"
import { InfoIcon } from "./icons"
import { StatusMark } from "./status-mark"

type Tone = "info" | "success" | "warning" | "error"

const FILL: Record<Tone, string> = {
  info: "bg-info-fill",
  success: "bg-success-fill",
  warning: "bg-warning-fill",
  error: "bg-error-fill",
}

function Mark({ tone }: { tone: Tone }) {
  if (tone === "error") return <StatusMark status="failed" className="mt-0.5" />
  if (tone === "success") return <StatusMark status="done" className="mt-0.5" />
  return <InfoIcon aria-hidden className={cn("mt-0.5 size-4 shrink-0", tone === "warning" ? "text-warning-text" : "text-info-text")} />
}

function Alert({ tone = "info", title, action, className, children, ...props }: ComponentProps<"div"> & { tone?: Tone; title?: string; action?: ReactNode }) {
  return (
    <div
      data-slot="alert"
      data-tone={tone}
      className={cn("flex min-w-0 flex-wrap items-start gap-x-3 gap-y-2 rounded-(--nb-radius-block) px-3 py-2 text-sm text-fg-primary", FILL[tone], className)}
      {...props}
    >
      <div className="flex min-w-0 flex-1 basis-60 items-start gap-2">
        <Mark tone={tone} />
        <div className="flex min-w-0 flex-col gap-0.5 wrap-anywhere">
          {title && <p className="font-semibold">{title}</p>}
          {children && <div>{children}</div>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export { Alert }
export type { Tone as AlertTone }
