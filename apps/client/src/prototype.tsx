/*
 * Prototype switches (docs/architecture.md, section 5): one global switch for how the server answers the next
 * action, the same on every screen. Screens ask `respond()` and get the answer after a short delay, as from a network.
 * An answer never reaches a screen that was left: Back while Submit was running still sent the details (decision 014).
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef } from "react"

export type Response = "success" | "error" | "no-response"
export const RESPONSES: [Response, string][] = [
  ["success", "Success"],
  ["error", "Error"],
  ["no-response", "No response"],
]

export const ResponseContext = createContext<Response>("success")

/** Resolves with the switch's answer after a network-like delay, if the screen is still there. Stable while the switch stays put. */
export function useRespond() {
  const response = useContext(ResponseContext)
  const onScreen = useRef(false)
  useEffect(() => {
    onScreen.current = true
    return () => { onScreen.current = false }
  }, [])
  return useCallback(
    () =>
      new Promise<Response>((resolve) =>
        setTimeout(() => onScreen.current && resolve(response), response === "no-response" ? 2500 : 900)
      ),
    [response]
  )
}

export const NO_CONNECTION = "We could not reach NEON BANK. Check your connection and try again."

/** A screen with fields says how to fill itself; the panel's «Fill This Screen» and «Auto-fill» call it. */
export const AutofillContext = createContext<(fill: () => void) => () => void>(() => () => {})

export function useAutofill(fill: () => void) {
  const register = useContext(AutofillContext)
  const latest = useRef(fill)
  useLayoutEffect(() => {
    latest.current = fill
  })
  useEffect(() => register(() => latest.current()), [register])
}
