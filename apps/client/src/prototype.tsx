/*
 * Prototype switches (docs/architecture.md, section 5): one global switch for how the server answers the next
 * action, the same on every screen. Screens ask `respond()` and get the answer after a short delay, as from a network.
 */
import { createContext, useCallback, useContext } from "react"

export type Response = "success" | "error" | "no-response"
export const RESPONSES: [Response, string][] = [
  ["success", "Success"],
  ["error", "Error"],
  ["no-response", "No response"],
]

export const ResponseContext = createContext<Response>("success")

/** Resolves with the switch's answer after a network-like delay. Stable while the switch stays put. */
export function useRespond() {
  const response = useContext(ResponseContext)
  return useCallback(
    () => new Promise<Response>((resolve) => setTimeout(() => resolve(response), response === "no-response" ? 2500 : 900)),
    [response]
  )
}

export const NO_CONNECTION = "We could not reach NEON BANK. Check your connection and try again."
