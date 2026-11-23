/*
 * The prototype's server (decisions 019, 020), as in the client (012), and its data. Two switches, kept for the tab
 * (sessionStorage), so a reload keeps them:
 *   - «Server answers»: how the server answers the next request, the same for loading the queue, opening an
 *     application and sending a decision. A screen asks `respond()` and gets the answer after a network-like delay;
 *     nothing reaches a screen that was left.
 *   - «Data»: what the server holds: the 12 examples, 120 with a generated crowd, or none (the empty queue).
 * In the demo (decision 021) the store holds the applications instead: «Data» is gone, the store is what there is.
 * The client has the same small hook in its own `prototype.tsx`: two apps, two copies of eight lines, until the demo
 * (slice 5) puts both in one page and they share one switch.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { CROWD, EXAMPLES, EXAMPLES_NOW } from "@neon/case/examples"
import type { Application, Moment, Store } from "@neon/case"
import { Button } from "@neon/ui/components/button"

export type Response = "success" | "error" | "no-response"
export const RESPONSES: [Response, string][] = [
  ["success", "Success"],
  ["error", "Error"],
  ["no-response", "No response"],
]

export type DataSet = "typical" | "many" | "none"
export const DATA_SETS: [DataSet, string][] = [
  ["typical", "Typical"],
  ["many", "Many"],
  ["none", "None"],
]
const HELD: Record<DataSet, Application[]> = { typical: EXAMPLES, many: [...EXAMPLES, ...CROWD], none: [] }

export const NO_CONNECTION = "We could not reach NEON BANK. Check your connection and try again."

function stored<T extends string>(key: string, values: [T, string][]): T {
  try {
    const value = sessionStorage.getItem(key)
    return values.some(([v]) => v === value) ? (value as T) : values[0]![0]
  } catch {
    return values[0]![0]
  }
}
function keep(key: string, value: string) {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    // Private window or blocked storage: the switch still works for this page.
  }
}

type Prototype = { response: Response; setResponse: (r: Response) => void; data: DataSet; setData: (d: DataSet) => void; store?: Store }
const PrototypeContext = createContext<Prototype>({ response: "success", setResponse: () => {}, data: "typical", setData: () => {} })

const never = () => () => {}
const none = () => undefined

export function ResponseProvider({ store, children }: { store?: Store; children: ReactNode }) {
  const [response, setR] = useState(() => stored("nb-backoffice-response", RESPONSES))
  const [data, setD] = useState(() => stored("nb-backoffice-data", DATA_SETS))
  const value: Prototype = {
    response,
    setResponse: (r) => (setR(r), keep("nb-backoffice-response", r)),
    data,
    setData: (d) => (setD(d), keep("nb-backoffice-data", d)),
    store,
  }
  return <PrototypeContext value={value}>{children}</PrototypeContext>
}

/** What the server holds now; the screens read it only through `respond()`'s answer. */
export function useHeld() {
  const { data, store } = useContext(PrototypeContext)
  const live = useSyncExternalStore(store?.subscribe ?? never, store?.all ?? none)
  return live ?? HELD[data]
}

/** The demo's store, or none when the back-office runs alone. */
export const useStore = () => useContext(PrototypeContext).store

/*
 * Time. Alone, the examples are a scene frozen at EXAMPLES_NOW: findings and waiting are judged then, and a decision
 * is dated by a clock that runs on from it. In the demo (021) the applications come from the phone with the real
 * time, so both are the real clock.
 */
const opened = Date.now()
const exampleClock = (): Moment => new Date(Date.parse(EXAMPLES_NOW) + (Date.now() - opened)).toISOString()
const realClock = (): Moment => new Date().toISOString()

export function useTime(): { now: Moment; clock: () => Moment } {
  return useStore() ? { now: realClock(), clock: realClock } : { now: EXAMPLES_NOW, clock: exampleClock }
}

/** Resolves with the switch's answer after a network-like delay, if the screen is still there. */
export function useRespond() {
  const { response } = useContext(PrototypeContext)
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

function Switch<T extends string>({ id, label, values, value, onChange }: { id: string; label: string; values: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <>
      <span id={id} className="text-xs text-fg-secondary">
        {label}
      </span>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-1">
        {values.map(([v, text]) => (
          <Button key={v} variant={v === value ? "primary" : "ghost"} aria-pressed={v === value} onClick={() => onChange(v)}>
            {text}
          </Button>
        ))}
      </div>
    </>
  )
}

/** A thin strip above the product, in S: it is the prototype's, not the operator's. */
export function PrototypeStrip() {
  const { response, setResponse, data, setData, store } = useContext(PrototypeContext)
  return (
    <aside aria-label="Prototype" data-density="s" className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line-subtle bg-surface-panel px-(--nb-page-px) py-1.5">
      <span className="text-xs font-semibold text-fg-secondary">Prototype</span>
      <Switch id="server-answers" label="Server answers" values={RESPONSES} value={response} onChange={setResponse} />
      {!store && <Switch id="server-data" label="Data" values={DATA_SETS} value={data} onChange={setData} />}
    </aside>
  )
}
