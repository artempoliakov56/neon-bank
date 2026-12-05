/*
 * The phone the client lives in. On a phone it is the screen itself; on a wider screen a 390 × 844 frame, as the
 * mockups draw it, with the status bar and the home indicator drawn only there (a real phone has its own). The thin
 * background lines of the mockups lie behind every screen; toasts stay inside the frame.
 */
import { useState, type ReactNode } from "react"
import { Toaster, ToastProvider } from "@neon/ui/components/toast"
import statusBar from "@/assets/status-bar.svg"
import { BackgroundLines } from "@/background-lines"
import { PhoneScreenContext } from "@/phone"

/**
 * `screen`: what scrolls; `bar`: the bottom bar, when the screen has one; `extra`: parts with no place of their own.
 * A new `run` starts the phone afresh (a «Jump to»), with nothing of the last one left on it.
 */
export function PhoneFrame({ run, screen, bar, extra }: { run: number; screen: ReactNode; bar?: ReactNode; extra?: ReactNode }) {
  const [phoneEl, setPhoneEl] = useState<HTMLElement | null>(null)
  return (
    <PhoneScreenContext.Provider value={phoneEl}>
      <ToastProvider>
        <main
          ref={setPhoneEl}
          key={run}
          className="group/app relative isolate flex h-dvh w-full flex-col overflow-hidden bg-surface-page has-[[data-camera]]:bg-surface-panel sm:h-211 sm:w-97.5 sm:rounded-(--nb-radius-block) sm:shadow-card"
        >
          <BackgroundLines />
          {/* Opaque, and the content fades in under it: nothing scrolls under «9:41». */}
          <img src={statusBar} alt="" aria-hidden className="pointer-events-none relative z-10 hidden h-11 w-full shrink-0 bg-surface-page group-has-[[data-camera]]/app:bg-transparent sm:block" />
          {/* The fade is the page's fill over the content's top 12 px, not a mask on the scroll area: a mask makes it
              the glass blocks' backdrop root, and their blur then never sees the lines behind. */}
          <div aria-hidden className="pointer-events-none relative z-10 -mb-3 h-3 shrink-0 bg-linear-to-b from-surface-page to-transparent group-has-[[data-camera]]/app:hidden" />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-[env(safe-area-inset-top)] [scrollbar-width:none]">{screen}</div>
          {bar}
          <Toaster container={phoneEl} />
          {extra}
          <div aria-hidden className="pointer-events-none relative z-10 hidden h-8.5 shrink-0 items-center justify-center bg-surface-page group-has-[[data-camera]]/app:bg-transparent sm:flex">
            <span className="h-1.25 w-33.5 rounded-full bg-fg-primary" />
          </div>
        </main>
      </ToastProvider>
    </PhoneScreenContext.Provider>
  )
}
