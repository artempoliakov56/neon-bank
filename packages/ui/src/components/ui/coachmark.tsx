/*
 * Coachmark and Tour — ours, not shadcn files (decision 036): a guided tour that waits for what it asks.
 *
 * Coachmark: a small card beside a target (Base UI Popover, anchored to the target's rectangle) and a soft ring
 * around the target. No dark overlay: the person must be able to press the target, so the popover is not modal and
 * never takes the focus (`initialFocus`/`finalFocus` false), and the ring lets clicks through. A title of a few
 * words, one line why, «3 of 7» and Skip tour; the last step a Done button instead of the count. Its motion reads
 * the motion tokens and stops for reduced motion.
 * A target is an element of this page or a function that measures a rectangle (a part of an iframe: the app knows
 * the frame's place and scale). It is measured every frame while shown, so the card follows scrolling and layout;
 * while there is nothing to point at (the row is not drawn yet), the card waits hidden.
 *
 * Tour: steps as data. Each step says what it points at and when it is done (`done(state)`); the tour reads the
 * app's state a few times a second and moves on by itself, through every step already done, to the first that is
 * not (`next` branches: a verdict that asks the client again goes to «the client answers», then back). Nothing to
 * press but Skip tour, and Done at the end.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Popover } from "@base-ui/react/popover"
import { Button } from "./button"

export type Rect = { x: number; y: number; width: number; height: number }
export type Target = Element | (() => Rect | null) | null | undefined

function measure(target: Target): Rect | null {
  if (!target) return null
  if (typeof target === "function") return target()
  if (!target.isConnected) return null
  const r = target.getBoundingClientRect()
  return r.width === 0 && r.height === 0 ? null : { x: r.x, y: r.y, width: r.width, height: r.height }
}
const same = (a: Rect | null, b: Rect | null) =>
  a === b || (a !== null && b !== null && Math.abs(a.x - b.x) < 0.5 && Math.abs(a.y - b.y) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5)

/** The target's rectangle, every frame while mounted. */
function useRect(target: Target) {
  const [rect, setRect] = useState<Rect | null>(() => measure(target))
  const latest = useRef(target)
  latest.current = target
  useEffect(() => {
    let frame = 0
    const read = () => {
      const next = measure(latest.current)
      setRect((now) => (same(now, next) ? now : next))
    }
    const tick = () => {
      read()
      frame = requestAnimationFrame(tick)
    }
    tick()
    // A page in the background gets no frames: a timer keeps the card where its target is all the same.
    const timer = setInterval(read, 250)
    return () => {
      cancelAnimationFrame(frame)
      clearInterval(timer)
    }
  }, [])
  return rect
}

function Coachmark({ target, title, why, step, total, side = "bottom", action, onSkip, id }: {
  target: Target
  title: string
  why: string
  /** «3 of 7»; leave out on a closing card. */
  step?: number
  total?: number
  side?: "top" | "bottom" | "left" | "right"
  /** A button in place of the count (Done on the last card). */
  action?: ReactNode
  onSkip: () => void
  /** Names the step on the card (`data-step`), for checks. */
  id?: string
}) {
  const rect = useRect(target)
  // Base UI keeps a virtual anchor as it is: a new one for each new rectangle makes it place the card again.
  const anchor = useMemo(() => (rect ? { getBoundingClientRect: () => DOMRect.fromRect(rect) } : null), [rect])
  return (
    <>
      {rect && (
        <div
          aria-hidden
          data-slot="coachmark-ring"
          className="pointer-events-none fixed z-40 animate-coachmark rounded-(--nb-radius-control) outline-2 outline-offset-4 outline-brand-strong motion-reduce:animate-none"
          style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}
        />
      )}
      <Popover.Root open={Boolean(rect)} modal={false}>
        <Popover.Portal>
          <Popover.Positioner anchor={anchor} side={side} sideOffset={16} collisionPadding={12} className="z-50">
            <Popover.Popup
              initialFocus={false}
              finalFocus={false}
              data-slot="coachmark"
              data-step={id}
              className="flex w-72 origin-(--transform-origin) flex-col gap-2 rounded-(--nb-radius-block) bg-surface-popover p-(--nb-block-p) text-fg-primary shadow-popover outline-none transition-[opacity,scale] duration-(--nb-motion-fast) ease-(--nb-ease-out) data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 motion-reduce:transition-none"
            >
              <Popover.Title className="text-sm font-semibold">{title}</Popover.Title>
              <Popover.Description className="text-sm text-fg-secondary">{why}</Popover.Description>
              <div data-density="s" className="flex items-center justify-between gap-3 pt-1">
                {action ?? <span className="text-xs text-fg-secondary tabular-nums">{step && total ? `${step} of ${total}` : ""}</span>}
                <Button variant="ghost" onClick={onSkip}>Skip tour</Button>
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </>
  )
}

export type TourStep<S> = {
  id: string
  /** The step's number in «n of total»; a branch shares the number of the step it stands for. */
  n?: number
  title: string
  why: string
  target: (state: S) => Target
  /** When the step is done; a step without it waits for Done or Skip. */
  done?: (state: S) => boolean
  /** Where to go when done; by default the next step in the list. */
  next?: (state: S) => string | undefined
  side?: "top" | "bottom" | "left" | "right"
  /** The closing card: this button ends the tour. */
  finish?: string
}

function Tour<S>({ steps, read, total, every = 200, onEnd }: {
  steps: TourStep<S>[]
  /** The app's state as the tour sees it, read a few times a second. */
  read: () => S
  total: number
  every?: number
  /** Skipped or finished: the app remembers it and takes the tour away. */
  onEnd: (how: "skipped" | "finished") => void
}) {
  const [state, setState] = useState(read)
  const reader = useRef(read)
  reader.current = read
  useEffect(() => {
    const t = setInterval(() => setState(reader.current()), every)
    return () => clearInterval(t)
  }, [every])
  const [at, setAt] = useState(steps[0]!.id)
  // Through every step already done, to the first that waits.
  useLayoutEffect(() => {
    let id = at
    for (let guard = 0; guard < steps.length * 2; guard++) {
      const index = steps.findIndex((s) => s.id === id)
      const step = steps[index]!
      if (!step.done?.(state)) break
      id = step.next?.(state) ?? steps[index + 1]?.id ?? id
      if (id === step.id) break
    }
    if (id !== at) setAt(id)
  }, [state, at, steps])
  const step = steps.find((s) => s.id === at)!
  return (
    <Coachmark
      key={step.id}
      id={step.id}
      target={step.target(state)}
      title={step.title}
      why={step.why}
      step={step.n}
      total={total}
      side={step.side}
      onSkip={() => onEnd("skipped")}
      action={step.finish ? <Button onClick={() => onEnd("finished")}>{step.finish}</Button> : undefined}
    />
  )
}

/** Whether a tour was seen already, read safely: storage can be off. */
function tourSeen(key: string) {
  try {
    return localStorage.getItem(key) !== null
  } catch {
    return true
  }
}
function markTourSeen(key: string, how: string) {
  try {
    localStorage.setItem(key, how)
  } catch {
    // Without storage it shows again next time.
  }
}

export { Coachmark, Tour, tourSeen, markTourSeen }
