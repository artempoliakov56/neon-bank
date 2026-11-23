/*
 * The demo (decision 021, slice 5 of 013): the client's phone beside the back-office, over one store in memory.
 * The phone is a frame of its own document (014): its motion, breakpoints and focus are its own. The store lives on
 * this window, where the phone's page reaches it; nothing is stored and nothing leaves the page, so a reload starts
 * the scene again. The store starts empty: the queue fills when the phone sends.
 */
import { StrictMode, useEffect, useRef, useState } from "react"
import { createRoot } from "react-dom/client"
import { createStore, type Store } from "@neon/case"
import { Button } from "@neon/ui/components/button"
import type { PhoneControls } from "@/app"
import { App as BackOffice } from "../../backoffice/src/app.tsx"
import "./console.css"

declare global {
  interface Window {
    neonStore?: Store
    /** The phone hands its prototype controls here (it has no panel of its own when embedded). */
    neonPhone?: (controls: PhoneControls) => void
  }
}

const store = createStore()
window.neonStore = store

const PHONE = { width: 390, height: 844 }

/** The phone at its own size, scaled to the window's height so its bottom stays in sight; never above 1. */
function Phone() {
  const [scale, setScale] = useState(1)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const fit = () => {
      const top = box.current?.getBoundingClientRect().top ?? 0
      // Room is left under it for the phone's controls.
      setScale(Math.min(1, Math.max(0.5, (window.innerHeight - Math.max(top, 16) - 64) / PHONE.height)))
    }
    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [])
  return (
    <div ref={box} className="shrink-0" style={{ width: PHONE.width * scale, height: PHONE.height * scale }}>
      <iframe
        title="The client's phone"
        src="phone.html"
        width={PHONE.width}
        height={PHONE.height}
        className="origin-top-left rounded-(--nb-radius-block) border-0 shadow-card"
        style={{ transform: `scale(${scale})` }}
      />
    </div>
  )
}

/** Under the phone: the client's prototype controls, for a demo that does not type every field. */
function PhoneBar() {
  const [controls, setControls] = useState<PhoneControls | null>(null)
  useEffect(() => {
    window.neonPhone = (next) => setControls(next)
    return () => {
      window.neonPhone = undefined
    }
  }, [])
  return (
    <div aria-label="The phone's prototype controls" role="group" data-density="s" className="flex flex-wrap items-center justify-center gap-2">
      <Button variant="secondary" disabled={!controls?.fill} onClick={() => controls?.fill?.()}>
        Fill This Screen
      </Button>
      <span className="text-xs text-fg-secondary">Jump to</span>
      <Button variant="ghost" disabled={!controls} onClick={() => controls?.jump("welcome")}>
        Welcome
      </Button>
      <Button variant="ghost" disabled={!controls} onClick={() => controls?.jump("summary")}>
        Summary
      </Button>
    </div>
  )
}

function Demo() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface-panel">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-(--nb-page-px) py-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="text-base font-semibold">NEON BANK Demo</h1>
          <p className="text-sm text-fg-secondary">
            The client&apos;s phone and the back-office share one store in this page. Send from the phone, decide in the back-office.
          </p>
        </div>
        <div data-density="s">
          <Button variant="secondary" onClick={() => window.location.assign(window.location.pathname)}>
            Start Again
          </Button>
        </div>
      </header>
      <div className="flex flex-1 flex-col items-center gap-(--nb-section-gap) px-(--nb-page-px) pb-(--nb-page-px) xl:flex-row xl:items-start">
        <section aria-label="The client" className="flex flex-col items-center gap-3 xl:sticky xl:top-4">
          <Phone />
          <PhoneBar />
        </section>
        <section aria-label="The back-office" className="w-full min-w-0 flex-1 overflow-hidden rounded-(--nb-radius-block) bg-surface-page shadow-card">
          <BackOffice store={store} />
        </section>
      </div>
    </div>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>
)
