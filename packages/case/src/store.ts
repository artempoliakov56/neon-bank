/*
 * The demo's one store (decision 021): the applications in memory, shared by the client and the back-office in one
 * page. A value and its listeners, no library (014: «one value in memory is enough until the demo»). Every change of
 * an application goes through `transition`, so the store cannot hold a state the model does not allow.
 * The client puts its own application (`upsert`); the operator's decisions and the client's resend are actions
 * (`apply`). Each app also runs alone without it, on its own data.
 */
import type { Application } from "./application.ts"
import { transition, type Action } from "./transitions.ts"

export type Store = {
  /** All applications, the newest version of each, in the order they came. */
  all: () => Application[]
  get: (id: string) => Application | undefined
  /** Puts an application as it is now: new, or the same id replaced. */
  upsert: (application: Application) => void
  /** Moves one application by the model; a refused move changes nothing and says why. */
  apply: (id: string, action: Action) => { ok: true } | { ok: false; error: string }
  /** Called after every change; returns the way to stop. */
  subscribe: (listener: () => void) => () => void
}

export function createStore(initial: Application[] = []): Store {
  let applications = [...initial]
  const listeners = new Set<() => void>()
  const changed = () => listeners.forEach((listener) => listener())
  return {
    all: () => applications,
    get: (id) => applications.find((a) => a.id === id),
    upsert(application) {
      const at = applications.findIndex((a) => a.id === application.id)
      applications = at === -1 ? [...applications, application] : applications.map((a, i) => (i === at ? application : a))
      changed()
    },
    apply(id, action) {
      const current = applications.find((a) => a.id === id)
      if (!current) return { ok: false, error: `There is no application ${id}` }
      const result = transition(current, action)
      if (!result.ok) return result
      applications = applications.map((a) => (a.id === id ? result.application : a))
      changed()
      return { ok: true }
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
