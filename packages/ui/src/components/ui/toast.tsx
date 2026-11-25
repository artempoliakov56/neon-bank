/*
 * Toast — ours, not a shadcn file (decision 033), on Base UI Toast: news that comes to the client while they do
 * something else («Jordan Rivers paid your request»). At the top of its `container` (the phone's screen), on the
 * pop-up surface, a mark in its tone and the words: success and info leave after 5 s, an error stays until closed
 * (rules 6: the reason has to be read). Announced to screen readers by Base UI; Close is a button with its name.
 * `ToastProvider` around the app, `Toaster` where they show, `useToast().add({ title, description, type })`.
 */
import { Toast } from "@base-ui/react/toast"
import { cn } from "cn"
import { CloseIcon, InfoIcon } from "./icons"
import { StatusMark } from "./status-mark"

type Tone = "success" | "error" | "info"

function Mark({ tone }: { tone: Tone }) {
  if (tone === "success") return <StatusMark status="done" className="mt-0.5" />
  if (tone === "error") return <StatusMark status="failed" className="mt-0.5" />
  return <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-info-text" />
}

function Toaster({ container }: { container?: HTMLElement | null }) {
  const { toasts } = Toast.useToastManager()
  return (
    <Toast.Portal container={container ?? undefined}>
      <Toast.Viewport data-slot="toast-viewport" className={cn(container ? "absolute" : "fixed", "inset-x-0 top-14 z-50 flex flex-col items-center gap-2 px-(--nb-page-px) outline-none")}>
        {toasts.map((toast) => {
          const tone = (toast.type as Tone | undefined) ?? "info"
          return (
            <Toast.Root
              key={toast.id}
              toast={toast}
              data-slot="toast"
              data-tone={tone}
              className={cn(
                "flex w-full items-start gap-3 rounded-(--nb-radius-block) bg-(--nb-popover-bg) p-4 text-fg-primary shadow-popover",
                "transition-[translate,opacity] duration-200 data-ending-style:-translate-y-2 data-ending-style:opacity-0 data-starting-style:-translate-y-2 data-starting-style:opacity-0"
              )}
            >
              <Mark tone={tone} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <Toast.Title className="text-base font-semibold" />
                <Toast.Description className="text-sm text-fg-secondary" />
              </div>
              <Toast.Close aria-label="Close" className="-m-1 flex size-8 items-center justify-center rounded-full text-fg-secondary outline-none hover:wash-hover focus-visible:focus-ring [&_svg]:size-4">
                <CloseIcon />
              </Toast.Close>
            </Toast.Root>
          )
        })}
      </Toast.Viewport>
    </Toast.Portal>
  )
}

const SHOWN_FOR = 5000

/**
 * Adds a toast; an error has no timeout, so it stays until closed. The others close after five seconds by a timer of
 * our own (2026-11-25): Base UI pauses its timers while the window has no focus, and the demo's phone is a frame that
 * rarely has it, so «… paid your request» stayed until closed and covered the list. Ours waits only while the pointer
 * is over the toasts or the focus is in them.
 */
function useToast() {
  const manager = Toast.useToastManager()
  return {
    add: ({ title, description, type = "info" }: { title: string; description?: string; type?: Tone }) => {
      const id = manager.add({ title, description, type, timeout: 0, priority: type === "error" ? "high" : "low" })
      if (type !== "error") {
        const close = () => {
          const viewport = document.querySelector("[data-slot=toast-viewport]")
          if (viewport && (viewport.matches(":hover") || viewport.contains(document.activeElement))) window.setTimeout(close, 1000)
          else manager.close(id)
        }
        window.setTimeout(close, SHOWN_FOR)
      }
      return id
    },
  }
}

const ToastProvider = Toast.Provider

export { ToastProvider, Toaster, useToast }
export type { Tone as ToastTone }
