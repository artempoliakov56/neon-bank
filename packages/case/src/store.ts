/*
 * The demo's one store (decisions 021, 035): the applications and the accounts in memory, shared by the client and
 * the back-office in one page. A value and its listeners, no library (014: «one value in memory is enough until the
 * demo»). Every change of an application goes through `transition`, every change of an account through `move`, so
 * the store cannot hold a state the models do not allow.
 * The client puts its own application and account (`upsert`, `putAccount`); the operator's decisions and the
 * client's resend are actions (`apply`, `applyAccount`). Each app also runs alone without it, on its own data.
 */
import { move, type Account, type MoneyAction } from "./account.ts"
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
  /** All accounts, by the order they came (035). */
  accounts: () => Account[]
  /** The account of a client, by the e-mail it belongs to. */
  account: (owner: string) => Account | undefined
  /** Puts an account as it is now: the client's own changes, already made by `move`. */
  putAccount: (account: Account) => void
  /** Moves one account by the model (the operator's decisions on a review); a refusal changes nothing. */
  applyAccount: (owner: string, action: MoneyAction) => { ok: true } | { ok: false; error: string }
  /** Called after every change; returns the way to stop. */
  subscribe: (listener: () => void) => () => void
}

export function createStore(initial: Application[] = [], initialAccounts: Account[] = []): Store {
  let applications = [...initial]
  let accounts = [...initialAccounts]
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
    accounts: () => accounts,
    account: (owner) => accounts.find((a) => a.owner === owner),
    putAccount(account) {
      if (!account.owner) return
      const at = accounts.findIndex((a) => a.owner === account.owner)
      accounts = at === -1 ? [...accounts, account] : accounts.map((a, i) => (i === at ? account : a))
      changed()
    },
    applyAccount(owner, action) {
      const current = accounts.find((a) => a.owner === owner)
      if (!current) return { ok: false, error: `There is no account of ${owner}` }
      const result = move(current, action)
      if (!result.ok) return { ok: false, error: result.error }
      accounts = accounts.map((a) => (a.owner === owner ? result.account : a))
      changed()
      return { ok: true }
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
