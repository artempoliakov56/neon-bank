/*
 * The prototype's server (decision 019), as in the client (012): one switch says how the server answers the next
 * request, the same for opening an application and for sending a decision. A screen asks `respond()` and gets the
 * answer after a network-like delay; nothing reaches a screen that was left. The switch is kept for the tab
 * (sessionStorage), so a reload can open a case with Error or No response.
 * The client has the same small hook in its own `prototype.tsx`: two apps, two copies of eight lines, until the demo
 * (slice 5) puts both in one page and they share one switch.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@neon/ui/components/button"

export type Response = "success" | "error" | "no-response"
export const RESPONSES: [Response, string][] = [
  ["success", "Success"],
  ["error", "Error"],
  ["no-response", "No response"],
]

export const NO_CONNECTION = "We could not reach NEON BANK. Check your connection and try again."

const KEY = "nb-backoffice-response"
function stored(): Response {
  try {
    const value = sessionStorage.getItem(KEY)
    return RESPONSES.some(([r]) => r === value) ? (value as Response) : "success"
  } catch {
    return "success"
  }
}

const ResponseContext = createContext<{ response: Response; setResponse: (r: Response) => void }>({ response: "success", setResponse: () => {} })

export function ResponseProvider({ children }: { children: ReactNode }) {
  const [response, set] = useState(stored)
  const setResponse = (r: Response) => {
    set(r)
    try {
      sessionStorage.setItem(KEY, r)
    } catch {
      // Private window or blocked storage: the switch still works for this page.
    }
  }
  return <ResponseContext value={{ response, setResponse }}>{children}</ResponseContext>
}

/** Resolves with the switch's answer after a network-like delay, if the screen is still there. */
export function useRespond() {
  const { response } = useContext(ResponseContext)
  const onScreen = useRef(false)
  useEffect(() => {
    onScreen.current = true
    return () => {
      onScreen.current = false
    }
  }, [])
  return useCallback(
    () => new Promise<Response>((resolve) => setTimeout(() => onScreen.current && resolve(response), response === "no-response" ? 2500 : 900)),
    [response]
  )
}

/** A thin strip above the product, in S: it is the prototype's, not the operator's. */
export function PrototypeStrip() {
  const { response, setResponse } = useContext(ResponseContext)
  return (
    <aside aria-label="Prototype" data-density="s" className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line-subtle bg-surface-panel px-(--nb-page-px) py-1.5">
      <span className="text-xs font-semibold text-fg-secondary">Prototype</span>
      <span id="server-answers" className="text-xs text-fg-secondary">
        Server answers
      </span>
      <div role="group" aria-labelledby="server-answers" className="flex flex-wrap gap-1">
        {RESPONSES.map(([r, label]) => (
          <Button key={r} variant={r === response ? "primary" : "ghost"} aria-pressed={r === response} onClick={() => setResponse(r)}>
            {label}
          </Button>
        ))}
      </div>
    </aside>
  )
}
