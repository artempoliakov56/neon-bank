/*
 * Dialog — Base UI Dialog in NEON BANK roles (the mockups' `modal_window`, screen 2.3.2 «How to Grant Permission»):
 * a popover-filled card centred over a dimmed page, title, text, content, and the actions in a row at the bottom.
 * Ours, not a shadcn file. Focus is trapped while open and returns to the trigger; Escape and the backdrop close it.
 */
import type { ReactNode } from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"

function Dialog({ open, onOpenChange, title, description, children, actions, className }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: ReactNode
  children?: ReactNode
  /** Buttons, laid out in a row of equal widths. */
  actions?: ReactNode
  className?: string
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-(--nb-overlay) transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <DialogPrimitive.Viewport className="fixed inset-0 z-50 flex items-center justify-center p-(--nb-page-px)">
          <DialogPrimitive.Popup
            data-slot="dialog"
            className={cn(
              "flex w-full max-w-85 flex-col gap-4 rounded-(--nb-radius-block) bg-(--nb-popover-bg) p-(--nb-block-p) text-center text-fg-primary shadow-popover outline-none",
              "transition-[opacity,scale] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0",
              className
            )}
          >
            <DialogPrimitive.Title className="text-base font-semibold">{title}</DialogPrimitive.Title>
            {description && <DialogPrimitive.Description className="text-sm text-fg-secondary">{description}</DialogPrimitive.Description>}
            {children}
            {actions && <div className="grid auto-cols-fr grid-flow-col gap-2 pt-2">{actions}</div>}
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

export { Dialog }
