/*
 * The prototype's switches (decisions 019, 020, 022), kept for the tab (sessionStorage), so a reload keeps them:
 *   - «States» (first «Prototype · Screen»; the owner: two words in a row read oddly): the state of the open screen, at once (rules, section 5: states are switches): Ready; Loading, the
 *     skeleton for as long as it is chosen; Error, the screen did not load, with Try Again. One error: for the one who
 *     looks, «an error» and «no answer» of a page are the same screen (the owner, 2026-11-23).
 *   - Sending a decision answers Success. Its Error and No response (019: the alert in the bar, Try Again) have no
 *     switch: a second one was noise for someone who looks for the first time (the owner, 2026-11-23). The browser
 *     checks reach them through `nb-backoffice-response` in sessionStorage.
 *   - «Data»: what the server holds: the 12 examples, 120 with a generated crowd, or none (the empty queue).
 * In the demo (decision 021) the store holds the applications instead: «Data» is gone, the store is what there is.
 * The client has a server switch of its own in its `prototype.tsx`, for its own requests.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react"
import { CROWD, EXAMPLES, EXAMPLES_NOW } from "@neon/case/examples"
import { accountsFor } from "@neon/case/bank-examples"
import { createStore, type Application, type Moment, type Store } from "@neon/case"
import { Button } from "@neon/ui/components/button"

export type Response = "success" | "error" | "no-response"
export const RESPONSES: [Response, string][] = [
  ["success", "Success"],
  ["error", "Error"],
  ["no-response", "No response"],
]

export type ScreenState = "ready" | "loading" | "error"
export const SCREEN_STATES: [ScreenState, string][] = [
  ["ready", "Ready"],
  ["loading", "Loading"],
  ["error", "Error"],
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

type Prototype = {
  screen: ScreenState
  setScreen: (s: ScreenState) => void
  data: DataSet
  setData: (d: DataSet) => void
  store?: Store
  /** Where the accounts are (035): the demo's store, or, alone, one of the back-office's own over the examples. */
  accounts: Store
}
// Alone, the verified examples' accounts, built by the model at the scene's moment, in a store of the page's own.
const ALONE = createStore([], accountsFor(EXAMPLES, EXAMPLES_NOW))
const PrototypeContext = createContext<Prototype>({ screen: "ready", setScreen: () => {}, data: "typical", setData: () => {}, accounts: ALONE })

const never = () => () => {}
const none = () => undefined

export function ResponseProvider({ store, children }: { store?: Store; children: ReactNode }) {
  const [screen, setS] = useState(() => stored("nb-backoffice-screen", SCREEN_STATES))
  const [data, setD] = useState(() => stored("nb-backoffice-data", DATA_SETS))
  const value: Prototype = {
    screen,
    setScreen: (s) => (setS(s), keep("nb-backoffice-screen", s)),
    data,
    setData: (d) => (setD(d), keep("nb-backoffice-data", d)),
    store,
    accounts: store ?? ALONE,
  }
  return <PrototypeContext value={value}>{children}</PrototypeContext>
}

/** What the server holds now. */
export function useHeld() {
  const { data, store } = useContext(PrototypeContext)
  const live = useSyncExternalStore(store?.subscribe ?? never, store?.all ?? none)
  return live ?? HELD[data]
}

/** The clients' accounts (035), kept current, and the store their decisions go to. */
export function useAccounts() {
  const { accounts } = useContext(PrototypeContext)
  return { accounts: useSyncExternalStore(accounts.subscribe, accounts.accounts), apply: accounts.applyAccount }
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

/**
 * A screen's load, as the «Screen» switch says, at once when it changes: Ready after a short skeleton, Loading for
 * as long as it is chosen, Error. `again` asks once more (Try Again); `key` changes ask again too (another data set).
 */
export function useScreenLoad(key: unknown = null): { state: "loading" | "ready" | "error"; again: () => void } {
  const { screen } = useContext(PrototypeContext)
  const [attempt, setAttempt] = useState(0)
  const [state, setState] = useState<"loading" | "ready" | "error">("loading")
  useEffect(() => {
    setState("loading")
    if (screen === "loading") return
    const t = setTimeout(() => setState(screen), 400)
    return () => clearTimeout(t)
  }, [screen, attempt, key])
  return { state, again: () => setAttempt((n) => n + 1) }
}

/** Sending a decision: resolves with the switch's answer after a network-like delay, if the screen is still there. */
export function useRespond() {
  const onScreen = useRef(false)
  useEffect(() => {
    onScreen.current = true
    return () => {
      onScreen.current = false
    }
  }, [])
  return useCallback(() => {
    // Read when pressed, so a check can change it between two presses without a reload.
    const response = stored("nb-backoffice-response", RESPONSES)
    return new Promise<Response>((resolve) => setTimeout(() => onScreen.current && resolve(response), response === "no-response" ? 2500 : 900))
  }, [])
}

function Switch<T extends string>({ id, label, values, value, onChange }: { id: string; label: string; values: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      <span id={id} className="text-xs text-fg-secondary">
        {label}
      </span>
      <span role="group" aria-labelledby={id} className="flex flex-wrap gap-1">
        {values.map(([v, text]) => (
          <Button key={v} variant={v === value ? "primary" : "ghost"} aria-pressed={v === value} onClick={() => onChange(v)}>
            {text}
          </Button>
        ))}
      </span>
    </span>
  )
}

/** A thin strip above the product, in S: it is the prototype's, not the operator's. */
export function PrototypeStrip() {
  const { screen, setScreen, data, setData, store } = useContext(PrototypeContext)
  return (
    // `data-backoffice-top`: where the back-office begins, for a new page to open there (navigation.ts).
    <aside aria-label="Prototype" data-backoffice-top data-density="s" className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line-subtle bg-surface-panel px-(--nb-page-px) py-1.5">
      <Switch id="screen-state" label="States" values={SCREEN_STATES} value={screen} onChange={setScreen} />
      {!store && <Switch id="server-data" label="Data" values={DATA_SETS} value={data} onChange={setData} />}
      <span className="text-xs text-fg-secondary lg:ml-auto">A made-up bank for a portfolio, synthetic data</span>
    </aside>
  )
}
