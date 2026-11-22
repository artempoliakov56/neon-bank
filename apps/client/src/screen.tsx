/*
 * Screen layout of the client app: an optional back button, the content, and the actions pinned to the bottom,
 * as in every screen of the mockups. Layout only; every control inside comes from the kit.
 */
import type { ReactNode } from "react"
import { ArrowLeftIcon } from "lucide-react"
import { Button } from "@neon/ui/components/button"

export function Screen({ onBack, title, lede, children, actions }: {
  onBack?: () => void
  title?: string
  lede?: ReactNode
  children?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-1 flex-col gap-(--nb-section-gap) p-(--nb-block-p)">
      {onBack && (
        <div className="-ml-2">
          <Button variant="ghost" size="icon" aria-label="Back" onClick={onBack}>
            <ArrowLeftIcon />
          </Button>
        </div>
      )}
      {(title || lede) && (
        <header className="flex flex-col gap-2">
          {title && <h1 className="text-2xl font-semibold">{title}</h1>}
          {lede && <p className="text-base text-fg-secondary">{lede}</p>}
        </header>
      )}
      {children}
      {actions && <footer className="mt-auto flex flex-col gap-3 pt-(--nb-section-gap)">{actions}</footer>}
    </div>
  )
}
