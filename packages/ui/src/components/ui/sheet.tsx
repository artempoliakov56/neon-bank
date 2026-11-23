/*
 * Sheet — ours, not a shadcn file (decision 027): the mockups' bottom sheet (3.2.1 «Find friends faster!»), on Base
 * UI Dialog. Rounded top, a grabber, a centred title, the text, the content, the actions stacked full width (the
 * primary first). It rises from the bottom of its `container` (the phone's screen; without one, the window) over a
 * dimmed page; Escape, a tap outside and Cancel close it, focus is trapped and returns. Rules section 6: below
 * 640 px a dialog is a sheet; in the client app every pop-up is.
 * Not built: closing by a swipe down (the grabber only shows it can be moved).
 */
import type { ReactNode } from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

function Sheet({ open, onOpenChange, title, description, children, actions, container, className }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children?: ReactNode
  /** Buttons, stacked full width, the primary first. */
  actions?: ReactNode
  /** Where it opens: the phone's screen in the prototype. */
  container?: HTMLElement | null
  className?: string
}) {
  // Inside a container the sheet is placed in it; alone, it is fixed to the window.
  const place = container ? "absolute" : "fixed"
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal container={container ?? undefined}>
        <DialogPrimitive.Backdrop className={cn(place, "inset-0 z-50 bg-(--nb-overlay) transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0")} />
        <DialogPrimitive.Popup
          data-slot="sheet"
          className={cn(
            place,
            "inset-x-0 bottom-0 z-50 flex max-h-[85%] flex-col gap-4 overflow-y-auto rounded-t-(--nb-radius-block) bg-(--nb-popover-bg) px-(--nb-page-px) pt-3 pb-8 text-fg-primary shadow-popover outline-none",
            "transition-transform duration-200 ease-out data-ending-style:translate-y-full data-starting-style:translate-y-full",
            className
          )}
        >
          <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-line-input" />
          <DialogPrimitive.Title className="text-center text-xl font-semibold">{title}</DialogPrimitive.Title>
          {description && <DialogPrimitive.Description className="text-base">{description}</DialogPrimitive.Description>}
          {children}
          {actions && <div className="flex flex-col gap-3 pt-2">{actions}</div>}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { Sheet }
