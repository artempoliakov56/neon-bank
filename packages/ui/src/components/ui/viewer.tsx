/*
 * Viewer — pictures shown large, one at a time, over the page (decision 016, the owner: every file can be enlarged,
 * several in one block are paged). Ours, on Base UI Dialog: focus is trapped while open and returns to the
 * thumbnail; Escape closes; ← and → page, as the buttons at the sides; «2 of 6» says where you are.
 * A picture fills the frame and keeps its proportions (an svg's viewBox letterboxes itself).
 */
import { useCallback, useState, type KeyboardEvent, type ReactNode } from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"
import { surroundingsOf, type Surroundings } from "../../lib/surroundings"
import { Button } from "./button"
import { ArrowBackIcon, CloseIcon } from "./icons"

type ViewerItem = { label: string; picture: ReactNode }

function Viewer({ items, index, onIndexChange }: {
  items: ViewerItem[]
  /** The picture shown, or null while closed. */
  index: number | null
  onIndexChange: (index: number | null) => void
}) {
  const open = index !== null
  // Measured afresh at each opening, as Dialog does: the theme and density of the place it was opened from.
  const [around, setAround] = useState<Surroundings | null>(null)
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setAround(null)
  }
  const measure = useCallback((el: HTMLSpanElement | null) => {
    if (el) setAround(surroundingsOf(el))
  }, [])

  const item = index === null ? undefined : items[index]
  const last = items.length - 1
  const go = (to: number) => index !== null && to >= 0 && to <= last && onIndexChange(to)

  function keys(event: KeyboardEvent) {
    if (index === null) return
    if (event.key === "ArrowLeft") go(index - 1)
    else if (event.key === "ArrowRight") go(index + 1)
    else return
    event.preventDefault()
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={(next) => !next && onIndexChange(null)}>
      {open && around === null && <span ref={measure} hidden />}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop {...around} className="fixed inset-0 z-50 bg-(--nb-overlay) transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogPrimitive.Viewport {...around} className="fixed inset-0 z-50 flex p-(--nb-page-px)">
          <DialogPrimitive.Popup
            data-slot="viewer"
            onKeyDown={keys}
            className={cn(
              "flex min-h-0 w-full flex-col gap-3 rounded-(--nb-radius-block) bg-(--nb-popover-bg) p-(--nb-block-p) text-fg-primary shadow-popover outline-none",
              "transition-[opacity,scale] duration-150 data-ending-style:scale-98 data-ending-style:opacity-0 data-starting-style:scale-98 data-starting-style:opacity-0"
            )}
          >
            <div className="flex items-center gap-3">
              <DialogPrimitive.Title className="min-w-0 flex-1 truncate text-base font-semibold">{item?.label}</DialogPrimitive.Title>
              {items.length > 1 && index !== null && (
                <span className="text-sm text-fg-secondary tabular-nums">
                  {index + 1} of {items.length}
                </span>
              )}
              <DialogPrimitive.Close render={<Button variant="ghost" size="icon" aria-label="Close" />}>
                <CloseIcon className="size-6" />
              </DialogPrimitive.Close>
            </div>
            {/* The arrows stand at the sides of the picture from 640 up; on a phone they would cover it, so they go under it. */}
            <div className="relative flex min-h-0 flex-1 flex-col gap-3">
              <div className="flex min-h-0 flex-1 items-center justify-center rounded-(--nb-field-radius) bg-surface-inset p-2 [&_svg[data-slot=specimen]]:size-full">
                {item?.picture}
              </div>
              {items.length > 1 && index !== null && (
                <div className="flex justify-between sm:contents">
                  <Button variant="secondary" size="icon" aria-label="Previous picture" disabled={index === 0} onClick={() => go(index - 1)} className="sm:absolute sm:top-1/2 sm:left-2 sm:-translate-y-1/2">
                    <ArrowBackIcon className="size-6" />
                  </Button>
                  <Button variant="secondary" size="icon" aria-label="Next picture" disabled={index === last} onClick={() => go(index + 1)} className="sm:absolute sm:top-1/2 sm:right-2 sm:-translate-y-1/2">
                    <ArrowBackIcon className="size-6 rotate-180" />
                  </Button>
                </div>
              )}
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { Viewer }
export type { ViewerItem }
