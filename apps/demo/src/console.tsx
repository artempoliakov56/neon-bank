/*
 * The demo (decisions 021, 022, slice 5 of 013): the client's phone beside the back-office, over one store in memory.
 * The phone is a frame of its own document (014): its motion, breakpoints and focus are its own. The store lives on
 * this window, where the phone's page reaches it; nothing is stored and nothing leaves the page, so a reload starts
 * the scene again. It starts with five of the examples (036: three in review, one for the client, one verified) moved to
 * this moment, so the queue has cases to open without a crowd; the
 * phone's application joins them when it is sent.
 * Two sides, each said in words above it: the client's app, the bank's back-office in a window of its own (022).
 * Hints at the moments where the story crosses between the two sides (036, ./hints.tsx); always on.
 */
import { StrictMode, useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { createRoot } from "react-dom/client"
import { createStore, type Store } from "@neon/case"
import { examplesAt, SCENE } from "@neon/case/examples"
import { accountsFor } from "@neon/case/bank-examples"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Switch } from "@neon/ui/components/switch"
import type { PhoneControls } from "@/app"
import { App as BackOffice } from "../../backoffice/src/app.tsx"
import { DemoHints } from "./hints.tsx"
import "./console.css"

declare global {
  interface Window {
    neonStore?: Store
    /** The phone hands its prototype controls here (it has no panel of its own when embedded). */
    neonPhone?: (controls: PhoneControls) => void
  }
}

// The scene's five examples (036) moved to this moment, and the account their verified client opened (035).
const startedAt = new Date().toISOString()
const startingApplications = examplesAt(startedAt, SCENE)
const store = createStore(startingApplications, accountsFor(startingApplications, startedAt))
window.neonStore = store
// What the scene started with: the hints tell the phone's application from them (036).
const SCENE_IDS = new Set(startingApplications.map((a) => a.id))

// Tips always show (the owner, 2026-11-25: no «Hide Tips»); `?tips=off` is for the browser checks' own walk.
const TIPS = new URLSearchParams(window.location.search).get("tips") !== "off"

const PHONE = { width: 390, height: 844 }

/**
 * The phone scaled to fill the window's height, its controls in sight under it (the owner, 2026-11-25: «as large as
 * the screen allows, Auto-fill still visible, for any screen»), counted from the sticky top, not from under the page's
 * header (2026-11-30). The controls' own height is measured, not guessed;
 * between half and 1.25 of the phone's size. The controls take the phone's width.
 */
function Phone({ controls }: { controls: PhoneControls | null }) {
  const [scale, setScale] = useState(1)
  const box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const column = useRef<HTMLDivElement>(null)
  const [stickTop, setStickTop] = useState(16)
  useEffect(() => {
    const fit = () => {
      // Only the first row, Fill This Screen, must be in sight (the owner, 2026-11-25); Auto-fill and Jump to lie under it.
      const below = (panel.current?.querySelector<HTMLElement>("[data-fill-row]")?.offsetHeight ?? 56) + 12 + 16
      // Sized as if the page's header were already scrolled away (the owner, 2026-11-30): the column sticks 16 px from
      // the top, and there the phone and Fill This Screen fill the window. Unscrolled, the header pushes them down.
      const byHeight = (window.innerHeight - 16 - below) / PHONE.height
      const byWidth = (document.documentElement.clientWidth - 32) / PHONE.width // a narrow window: never past its edge
      setScale(Math.min(1.25, byWidth, Math.max(0.5, byHeight)))
      // Sticky 16 px from the top while the phone and Fill This Screen fit: the phone stays whole, and Auto-fill and
      // Jump to come into sight at the end of the page, when the column leaves with its side. In a window too short
      // even for the half-size phone, sticky by its bottom instead, so the controls can still be scrolled to.
      setStickTop(byHeight >= 0.5 ? 16 : Math.min(16, window.innerHeight - (column.current?.offsetHeight ?? 0) - 16))
    }
    fit()
    const watch = new ResizeObserver(fit)
    if (panel.current) watch.observe(panel.current)
    if (column.current) watch.observe(column.current)
    window.addEventListener("resize", fit)
    return () => { watch.disconnect(); window.removeEventListener("resize", fit) }
  }, [])
  return (
    <div ref={column} className="flex flex-col gap-3 xl:sticky" style={{ width: PHONE.width * scale, top: stickTop }}>
      <PhoneFrame box={box} scale={scale} />
      <div ref={panel}><PhoneControlsPanel controls={controls} /></div>
    </div>
  )
}

function PhoneFrame({ box, scale }: { box: RefObject<HTMLDivElement | null>; scale: number }) {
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

/** Under the phone: the client's prototype controls, so nobody has to type every field (022). */
function PhoneControlsPanel({ controls }: { controls: PhoneControls | null }) {
  // Three rows, each one thing (the owner: Jump to beside Auto-fill, wrapping, looked strange); Fill This Screen first.
  return (
    <div role="group" aria-label="The phone's prototype controls" data-density="s" className="flex w-full flex-col divide-y divide-line-subtle rounded-(--nb-radius-block) bg-surface-card shadow-card">
      <div data-fill-row className="px-3 py-2.5">
        <Button block variant="secondary" disabled={!controls?.fill} onClick={() => controls?.fill?.()}>
          Fill This Screen
        </Button>
      </div>
      <div className="flex items-center justify-between gap-3 px-3 py-2.5">
        <label htmlFor="auto-fill" className="flex min-w-0 flex-col text-sm">
          <span className="font-semibold">Auto-fill</span>
          <span className="text-xs text-fg-secondary">Every screen fills itself with synthetic data</span>
        </label>
        <Switch id="auto-fill" checked={controls?.auto ?? false} disabled={!controls} onCheckedChange={(on) => controls?.setAuto(on)} />
      </div>
      <div className="flex flex-col gap-1.5 px-3 py-2.5">
        <span id="jump-to" className="text-xs font-semibold text-fg-secondary">Jump to</span>
        <div role="group" aria-labelledby="jump-to" className="flex flex-wrap gap-2">
          <Button variant="secondary" className="grow" disabled={!controls} onClick={() => controls?.jump("welcome")}>
            Welcome
          </Button>
          <Button variant="secondary" className="grow" disabled={!controls} onClick={() => controls?.jump("summary")}>
            Check Your Details
          </Button>
        </div>
      </div>
    </div>
  )
}

/** What a side of the demo is, in words above it. */
function Side({ name, who, label, className, children }: { name: string; who: string; label: string; className?: string; children: ReactNode }) {
  return (
    <section aria-label={label} className={className}>
      <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <Badge>{name}</Badge>
        <span className="text-sm text-fg-secondary">{who}</span>
      </header>
      {children}
    </section>
  )
}

// The fourth, the bank (decision 029): verified, the client's account opens on the phone at once.
const STEPS = ["The client sends", "The operator decides", "The client sees the answer", "Verified: the bank opens"]

function Demo() {
  // The phone hands its prototype controls here: the panel under it shows them, a hint may press one (036).
  const [controls, setControls] = useState<PhoneControls | null>(null)
  useEffect(() => {
    window.neonPhone = (next) => setControls(next)
    return () => {
      window.neonPhone = undefined
    }
  }, [])
  return (
    <div className="flex min-h-dvh flex-col bg-surface-panel">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="text-base font-semibold">NEON BANK · Demo</h1>
          <p className="text-sm text-fg-secondary">One application, two apps, one store in this page. Nothing leaves it.</p>
          {/* The owner: a small mark that the whole thing is made up (022). */}
          <p className="text-xs text-fg-secondary">A made-up bank for a design portfolio: every person, document and address is synthetic.</p>
        </div>
        <ol aria-label="The scene" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              <span aria-hidden className="flex size-6 items-center justify-center rounded-full bg-tag-fill text-xs font-semibold text-tag-on-fill tabular-nums">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
        <div data-density="s" className="flex gap-2">
          <Button variant="secondary" data-start-again onClick={() => window.location.assign(window.location.pathname)}>
            Start Again
          </Button>
        </div>
      </header>
      <div className="flex flex-1 flex-col items-center gap-(--nb-section-gap) p-(--nb-page-px) xl:flex-row xl:items-start">
        <Side name="Client app" who="What the customer sees on the phone" label="The client" className="flex max-w-full flex-col gap-3 xl:self-stretch">
          <Phone controls={controls} />
        </Side>
        <Side name="Back-office" who="What the bank's operator sees" label="The back-office" className="flex w-full min-w-0 flex-1 flex-col gap-3">
          {/* A window of its own; clipped, not hidden: `overflow: hidden` would make it the scroll box, and the decision
              bar would stick to its bottom, far down the page, instead of the window's (the owner, 2026-11-23). */}
          <div className="overflow-clip rounded-(--nb-radius-block) bg-surface-page shadow-card ring-1 ring-line-subtle">
            <BackOffice store={store} />
          </div>
        </Side>
      </div>
      {TIPS && <DemoHints store={store} scene={SCENE_IDS} />}
    </div>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>
)
