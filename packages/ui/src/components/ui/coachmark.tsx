/*
 * Coachmark and Hints — ours, not shadcn files (decision 036): hints that appear at the moment they are needed.
 *
 * Coachmark: a small card beside a target (Base UI Popover, anchored to the target's rectangle) and a soft ring
 * around the target. No dark overlay: the person must be able to press the target, so the popover is not modal and
 * never takes the focus (`initialFocus`/`finalFocus` false), and the ring lets clicks through. A title of a few
 * words, what and why in two short lines, and «Got It», which closes it; a hint whose next move is a press carries
 * that press as its own button (`action`), where the person already looks. The card stays in the window even when
 * its target is scrolled out of it (`sticky`). Its motion reads the motion tokens and stops for reduced motion.
 * A target is an element of this page or a function that measures a rectangle (a part of an iframe: the app knows
 * the frame's place and scale). It is measured every frame while shown, and on a timer for a page that gets no
 * frames, so the card follows scrolling and layout; while there is nothing to point at, the card waits hidden.
 *
 * Hints (the owner, 036: «a hint in the right moment», not a tour of steps): a list of moments, each with `when`,
 * read from the app's state a few times a second. A hint shows while its moment holds, one at a time (the first in
 * the list), until «Got It» or until the moment passes (the person did the thing); then it does not come back in
 * this visit. A moment may come again for something new (a second alert): `instance` names what it is about, and
 * each instance is a hint of its own. No count, no Next, no sequence to follow: a screen that explains itself has no
 * hint.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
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

/** The target's rectangle, every frame while mounted, and on a timer when the page gets no frames. */
function useRect(target: Target) {
  const [rect, setRect] = useState<Rect | null>(() => measure(target))
  const latest = useRef(target)
  useLayoutEffect(() => { latest.current = target })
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

function Coachmark({ target, title, why, side = "bottom", action, onClose, id }: {
  target: Target
  title: string
  why: string
  side?: "top" | "bottom" | "left" | "right"
  /** The next move itself, as the card's main button (it closes the card too). */
  action?: { label: string; onPress: () => void }
  /** «Got It»: the hint is understood and goes. */
  onClose: () => void
  /** Names the hint on the card (`data-hint`), for checks. */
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
          <Popover.Positioner anchor={anchor} side={side} sideOffset={16} collisionPadding={12} sticky className="z-50">
            <Popover.Popup
              initialFocus={false}
              finalFocus={false}
              data-slot="coachmark"
              data-hint={id}
              className="flex w-72 origin-(--transform-origin) flex-col gap-2 rounded-(--nb-radius-block) bg-surface-popover p-(--nb-block-p) text-fg-primary shadow-popover outline-none transition-[opacity,scale] duration-(--nb-motion-fast) ease-(--nb-ease-out) data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 motion-reduce:transition-none"
            >
              <Popover.Title className="text-sm font-semibold">{title}</Popover.Title>
              <Popover.Description className="text-sm text-fg-secondary">{why}</Popover.Description>
              <div data-density="s" className="flex flex-wrap justify-end gap-2 pt-1">
                <Button variant="secondary" onClick={onClose}>Got It</Button>
                {action && <Button onClick={() => { action.onPress(); onClose() }}>{action.label}</Button>}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </>
  )
}

export type Hint<S> = {
  id: string
  title: string
  why: string
  target: (state: S) => Target
  /** The moment: the hint shows while this holds. When it stops holding, the moment has passed for good. */
  when: (state: S) => boolean
  /** What this time of the moment is about (an alert's id): a new instance is a new hint. */
  instance?: (state: S) => string
  /** The next move as a button on the card, when there is one to press. */
  action?: (state: S) => { label: string; onPress: () => void } | null
  side?: "top" | "bottom" | "left" | "right"
}

function Hints<S>({ hints, read, every = 200 }: {
  hints: Hint<S>[]
  /** The app's state as the hints see it, read a few times a second. */
  read: () => S
  every?: number
}) {
  const [state, setState] = useState(read)
  const reader = useRef(read)
  useLayoutEffect(() => { reader.current = read })
  useEffect(() => {
    const t = setInterval(() => setState(reader.current()), every)
    return () => clearInterval(t)
  }, [every])
  // Shown once, closed once: «Got It», or the moment passing, puts a hint here for the rest of the visit.
  const [gone, setGone] = useState<ReadonlySet<string>>(() => new Set())
  const shown = useRef<string | null>(null)
  const key = (h: Hint<S>) => `${h.id}:${h.instance?.(state) ?? ""}`
  const current = hints.find((h) => !gone.has(key(h)) && h.when(state)) ?? null
  const currentKey = current ? key(current) : null
  useEffect(() => {
    const before = shown.current
    if (before && before !== currentKey) setGone((g) => new Set(g).add(before))
    shown.current = currentKey
  }, [currentKey])
  if (!current || !currentKey) return null
  return (
    <Coachmark
      key={currentKey}
      id={current.id}
      target={current.target(state)}
      title={current.title}
      why={current.why}
      side={current.side}
      action={current.action?.(state) ?? undefined}
      onClose={() => setGone((g) => new Set(g).add(currentKey))}
    />
  )
}

export { Coachmark, Hints }
