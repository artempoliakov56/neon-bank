/*
 * The client app: registration, identity verification and the bank it opens.
 * The state lives in hooks (`state/`): the application, the account, the client's preferences, and the prototype's
 * own controls, kept apart from the product. `ClientScreens` draws the step, `PhoneFrame` the phone around it.
 * In the demo (`embedded`) the page around the phone draws the frame's prototype panel and holds one store: the
 * client reads the newest application and account from it (`latest`, `accountOf`) and tells it every change
 * (`onApplication`, `onAccount`).
 */
import { useEffect, useState } from "react"
import { appealWaiting, newAccount, transition, type Account, type Application } from "@neon/case"
import { exampleAccount } from "@neon/case/bank-examples"
import { BottomNav } from "@neon/ui/components/bottom-nav"
import { RequestPayer } from "@/bank/request-payer"
import { ClientScreens } from "@/client-screens"
import { doneAll, doneIdentity, TEST_LOGIN } from "@/kyc/fixtures"
import { toApplication } from "@/kyc/to-application"
import { isTab, NAV, type JumpTarget, type Step } from "@/navigation"
import { preload } from "@/parts"
import { PhoneFrame } from "@/phone-frame"
import { AutofillContext, ResponseContext } from "@/prototype"
import { OPERATOR, operatorAnswer } from "@/prototype-operator"
import { PrototypePanel } from "@/prototype-panel"
import { useAccount } from "@/state/account"
import { useApplication } from "@/state/application"
import { usePreferences } from "@/state/preferences"
import { usePrototypeControls } from "@/state/prototype-controls"

export type { JumpTarget } from "@/navigation"

/** The prototype's controls a page around the phone can show, since the embedded phone has no panel. */
export type PhoneControls = {
  fill: (() => void) | null
  jump: (to: JumpTarget) => void
  auto: boolean
  setAuto: (on: boolean) => void
}

export function App({ onApplication, latest, accountOf, onAccount, embedded = false, onControls, autoFill = false }: {
  onApplication?: (application: Application) => void
  /** The newest version of an application, from the demo's store: the client shows it when it is its own. */
  latest?: (id: string) => Application | undefined
  embedded?: boolean
  onControls?: (controls: PhoneControls) => void
  /** Auto-fill on from the start: the demo, where nobody should have to type. */
  autoFill?: boolean
  /** The demo's store: the client's account as the bank holds it, the operator's decisions in it. */
  accountOf?: (owner: string) => Account | undefined
  /** Every change of the client's account, for the store. */
  onAccount?: (account: Account) => void
}) {
  const [step, go] = useState<Step>({ at: "welcome" })
  const [run, setRun] = useState(0)
  const app = useApplication({ latest, onApplication })
  const bank = useAccount({ accountOf, onAccount, verified: app.current?.status === "verified", email: app.email })
  const prefs = usePreferences()
  const prototype = usePrototypeControls(autoFill)

  // The verification flow and the bank load right after the first paint.
  useEffect(() => { preload() }, [])

  /** Prototype «Jump to»: a new client, at a part of the flow, with the earlier parts filled in (synthetic data). */
  function jump(to: JumpTarget) {
    const now = new Date().toISOString()
    setRun(run + 1)
    prefs.reset()
    app.setLoggedIn(false)
    if (to === "bank") {
      // A verified client with a month of history: the application verified through the model, the account built
      // by the model's own moves.
      const done = doneAll(now)
      const verified = transition(toApplication(done, TEST_LOGIN.email, now), { type: "verify", at: now, by: OPERATOR })
      if (!verified.ok) throw new Error(verified.error)
      app.setKyc(done)
      app.setEmail(TEST_LOGIN.email)
      app.setApplication(verified.application)
      bank.setAccount(exampleAccount(TEST_LOGIN.email, now))
      app.setStart(undefined)
      go({ at: "home", name: done.personal?.firstName ?? "" })
      return
    }
    app.setKyc(to === "personal-hub" ? doneIdentity(now) : to === "summary" ? doneAll(now) : null)
    app.setEmail(to === "welcome" ? "" : TEST_LOGIN.email)
    app.setApplication(null)
    bank.setAccount(newAccount("A-0001", to === "welcome" ? "" : TEST_LOGIN.email))
    app.setStart(to === "welcome" ? undefined : to)
    go(to === "welcome" ? { at: "welcome" } : { at: "kyc" })
  }

  // Every render: «Fill This Screen» follows the screen, and «Jump to» starts the next run.
  useEffect(() => onControls?.({ fill: prototype.fill, jump, auto: prototype.auto, setAuto: prototype.setAuto }))

  const { current } = app
  const appealing = current !== null && appealWaiting(current)

  return (
    <ResponseContext.Provider value={prototype.response}>
      <AutofillContext.Provider value={prototype.register}>
        <div className="flex min-h-dvh flex-col items-center sm:gap-(--nb-section-gap) sm:bg-surface-panel sm:p-(--nb-block-p)">
          <PhoneFrame
            run={run}
            screen={<ClientScreens step={step} go={go} app={app} bank={bank} prefs={prefs} onJump={jump} />}
            bar={isTab(step.at) && (
              <BottomNav
                items={NAV}
                current={step.at}
                onSelect={(id) => isTab(id) && go(id === "home" ? { at: "home", name: app.firstName } : { at: id })}
                className="relative z-10 shrink-0 pb-[env(safe-area-inset-bottom)]"
              />
            )}
            extra={<RequestPayer account={bank.account} autoPay={prefs.autoPay} onAccount={bank.setAccount} />}
          />
          {!embedded && (
            <PrototypePanel
              fill={prototype.fill}
              auto={prototype.auto}
              onAuto={prototype.setAuto}
              response={prototype.response}
              onResponse={prototype.setResponse}
              onJump={jump}
              onAnswer={current?.status === "in-review" || appealing ? (a) => app.decide(operatorAnswer(a)) : null}
              answers={appealing ? ["reopen", "keep-rejected"] : ["verify", "ask", "reject"]}
              onReview={bank.deciding ? (d) => bank.decideReview(d === "clear" ? "review-clear" : d === "ask" ? "review-ask" : "review-restrict") : null}
              onLift={bank.account.restriction ? () => bank.decideReview("review-lift") : null}
            />
          )}
        </div>
      </AutofillContext.Provider>
    </ResponseContext.Provider>
  )
}
