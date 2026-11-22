/*
 * Screen layout of the client app, measured from the mockups (decision 008):
 *   - a 72 px top bar with the back button (a 24 px ring, 44 px to tap) and an optional action on the right («Skip»);
 *   - the content: 32 px under the bar, screen padding at the sides, 16 px between blocks; the title is the regular
 *     24/36 heading;
 *   - the actions pinned to the bottom over a fade into the page, 16 px apart, 24 px from the bottom edge.
 * Layout only; every control inside comes from the kit.
 */
import type { ReactNode } from "react"
import { ArrowBackIcon } from "@neon/ui/components/icons"
import { useScreenStart } from "@/screen-start"

export function Screen({ onBack, aside, title, lede, children, actions, className }: {
  onBack?: () => void
  /** Action at the right of the top bar, e.g. «Skip». */
  aside?: ReactNode
  title?: string
  lede?: ReactNode
  children?: ReactNode
  actions?: ReactNode
  className?: string
}) {
  const root = useScreenStart<HTMLDivElement>()
  return (
    <div ref={root} className="relative isolate flex flex-1 flex-col">
      <div className="flex h-18 shrink-0 items-center justify-between px-(--nb-page-px)">
        {onBack ? <BackButton onClick={onBack} /> : <span />}
        {aside}
      </div>
      <div className={`flex flex-1 flex-col gap-4 px-(--nb-page-px) pt-8 pb-4 ${className ?? ""}`}>
        {(title || lede) && (
          <header className="flex flex-col gap-4">
            {title && <h1 tabIndex={-1} className="text-2xl font-normal outline-none">{title}</h1>}
            {lede && <div className="text-base">{lede}</div>}
          </header>
        )}
        {children}
      </div>
      {actions && (
        <footer className="sticky bottom-0 flex flex-col gap-4 bg-linear-to-b from-transparent to-surface-page to-75% px-(--nb-page-px) pt-4 pb-6">
          {actions}
        </footer>
      )}
    </div>
  )
}

/** The mockups' back button: a thin ring with an arrow, 24 px, inside a 44 px touch target. */
function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label="Back"
      onClick={onClick}
      className="group -m-2.5 flex size-11 items-center justify-center rounded-full outline-none focus-visible:focus-ring"
    >
      <span className="flex size-6 items-center justify-center rounded-full text-fg-primary ring-1 ring-line-input ring-inset group-hover:wash-hover group-active:wash-pressed">
        <ArrowBackIcon className="size-6" />
      </span>
    </button>
  )
}
