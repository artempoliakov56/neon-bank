/*
 * A new screen starts at its top with focus on its title: the steps replace each other in one scroll container, so
 * without this a screen opens scrolled where the last one was, and focus falls back to <body> with the old button.
 */
import { useEffect, useRef, useState } from "react"

export function useScreenStart<T extends HTMLElement>() {
  const root = useRef<T>(null)
  useEffect(() => {
    // Not scrollIntoView: it also scrolls the page and pushes the phone frame's status bar out of sight.
    root.current?.parentElement?.scrollTo(0, 0) // the phone frame's scroll container
    window.scrollTo(0, 0) // on a phone the page itself scrolls
    // In the demo the phone is a frame beside the console: a screen that changes there (an answer arrived) must not
    // take the focus from the operator's field. It takes it only while the phone has it (decision 021, from 014).
    if (window.parent === window || document.hasFocus()) root.current?.querySelector("h1")?.focus({ preventScroll: true })
  }, [])
  return root
}

let direction: "forward" | "back" = "forward"

/** Call in a Back handler, before the step changes: the next screen then arrives from the left. */
export function markBack() {
  direction = "back"
  setTimeout(() => (direction = "forward"), 100)
}

export function useEnterDirection() {
  return useState(() => direction)[0]
}

/** After a failed «Next» or «Done»: to the first field with an error, which may be scrolled out of sight. */
export function focusFirstError() {
  requestAnimationFrame(() => document.querySelector<HTMLElement>('main [aria-invalid="true"]')?.focus())
}
