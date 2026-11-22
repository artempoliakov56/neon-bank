/*
 * Success screen, as the mockups draw it (1.5.1, 2.8.1, 2.15.1): the big lime check in two grey rings and the
 * scattered dots around it, the title, a white 16 px message and a grey 14 px note, centred; one action.
 */
import type { ReactNode } from "react"
import sparkles from "@/assets/sparkles.svg"
import successCheck from "@/assets/success-check.svg"
import { Screen } from "@/screen"

export function SuccessScreen({ title, message, note, children, actions }: {
  title: string
  message: string
  note?: ReactNode
  children?: ReactNode
  actions: ReactNode
}) {
  return (
    <Screen actions={actions}>
      <img src={sparkles} alt="" aria-hidden className="success-sparkles pointer-events-none absolute top-3.25 left-6.25 -z-10 h-148 w-83.25 max-w-none" />
      <div className="flex flex-col items-center gap-16 text-center">
        <div aria-hidden className="relative size-25">
          <span className="success-ripple absolute inset-0 rounded-full ring-1 ring-brand-strong" />
          <span data-late className="success-ripple absolute inset-0 rounded-full ring-1 ring-brand-strong" />
          <img src={successCheck} alt="" className="success-check relative size-25" />
        </div>
        <div className="flex flex-col gap-8 px-6">
          <h1 tabIndex={-1} className="text-2xl font-normal outline-none">{title}</h1>
          <p className="text-base font-semibold">{message}</p>
          {note && <p className="text-sm font-semibold text-fg-secondary">{note}</p>}
        </div>
      </div>
      {children}
    </Screen>
  )
}
