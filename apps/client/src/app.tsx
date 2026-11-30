/*
 * The client app: registration (decision 007), identity verification (decision 009) and a minimal home.
 * On a phone it fills the screen. On a wider screen it sits in a 390 × 844 phone frame, as the mockups draw it: the
 * status bar and the home indicator are drawn only there (a real phone has its own), with the prototype switches
 * under the frame. The thin background lines of the mockups lie behind every screen (decision 008).
 * Submit creates the application of @neon/case, kept here in memory and handed to `onApplication` (decision 014).
 * The answer (decision 021): Home shows the newest version of the client's application, from `latest` when the demo
 * gives it (the operator's decision), or from the prototype panel's «Operator answers» alone. Send Again sends
 * `resend` with exactly the blocks asked for, through the model. `embedded`: in the demo's phone frame, without the
 * panel and the drawn phone (the demo draws both).
 */
import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { APPEAL_MAX, appealWaiting, FAVOURITES, move, needsDecision, newAccount, openRequest, transition, type Account, type Action, type Application } from "@neon/case"
import { exampleAccount } from "@neon/case/bank-examples"
import { PhoneScreenContext } from "@/phone"
import { BottomNav } from "@neon/ui/components/bottom-nav"
import { Toaster, ToastProvider } from "@neon/ui/components/toast"
import { RequestPayer } from "@/bank/request-payer"
import { CardIcon, ChartPieIcon, HomeFilledIcon, PersonIcon } from "@neon/ui/components/icons"
import statusBar from "@/assets/status-bar.svg"
import { BackgroundLines } from "@/background-lines"
import { ScreenSkeleton, skeletonFor } from "@/screen-skeleton"
import { doneAll, doneIdentity, TEST_LOGIN } from "@/kyc/fixtures"
import type { KycStart } from "@/kyc/flow"
import { AddMoney, AskForReview, AskToLookAgain, BankHome, CardScreen, History, KycFlow, PhoneLinking, preload, Profile, SendFlow, SourceOfFunds, Spending, TransactionDetails } from "@/parts"
import type { Verdict } from "@/kyc/summary"
import type { Kyc } from "@/kyc/state"
import { toApplication } from "@/kyc/to-application"
import { AutofillContext, ResponseContext, type Response } from "@/prototype"
import { PrototypePanel, type OperatorAnswer } from "@/prototype-panel"
import { AccountCreated } from "@/screens/account-created"
import { CreateAccount } from "@/screens/create-account"
import { LogIn } from "@/screens/log-in"
import { VerifyEmail } from "@/screens/verify-email"
import { Welcome } from "@/screens/welcome"

type Step =
  | { at: "welcome" }
  | { at: "login" }
  | { at: "create" }
  | { at: "verify"; email: string }
  | { at: "created" }
  | { at: "kyc" }
  | { at: "home"; name: string }
  | { at: "resend" }
  | { at: "add-money" }
  | { at: "history" }
  | { at: "details"; id: string; from: "home" | "history" | "card" | "spending" }
  | { at: "send"; to?: string }
  | { at: "request" }
  | { at: "card" }
  | { at: "profile" }
  | { at: "spending" }
  | { at: "source-of-funds"; review: string }
  | { at: "appeal"; review: string }
  | { at: "appeal-application" }
  | { at: "link-phone" }

/** Where «Jump to» can start: the start, a part of verification, or a verified account with a month of history. */
export type JumpTarget = "welcome" | KycStart | "bank"

// The bar holds places, Home's buttons verbs (decision 032): the mockups' home, wallet, chart (034) and profile.
const NAV = [
  { id: "home", label: "Home", icon: <HomeFilledIcon /> },
  { id: "card", label: "Card", icon: <CardIcon /> },
  { id: "spending", label: "Spending", icon: <ChartPieIcon /> },
  { id: "profile", label: "Profile", icon: <PersonIcon /> },
]
const TABS = ["home", "card", "spending", "profile"] as const

// The prototype's operator, invented, as the back-office's first (decision 017); not imported from the examples, so
// the client's bundle does not carry them (014).
const OPERATOR = { id: "OP-001", name: "Kai Example" }

/** What «Operator answers» decides: the face and the address asked again, or a neutral rejection. */
function operatorAnswer(answer: OperatorAnswer): Action {
  const at = new Date().toISOString()
  if (answer === "verify") return { type: "verify", at, by: OPERATOR }
  if (answer === "reject") return { type: "reject", at, by: OPERATOR, reason: { preset: "another-person", note: "" } }
  if (answer === "reopen") return { type: "reopen", at, by: OPERATOR, note: "" }
  if (answer === "keep-rejected") return { type: "keep-rejected", at, by: OPERATOR, note: "Decided from the prototype panel" }
  return { type: "request-info", at, by: OPERATOR, approved: ["personal"], reasons: [{ preset: "face-unclear", note: "" }, { preset: "proof-not-valid", note: "" }] }
}

/** The prototype's controls a page around the phone can show, since the embedded phone has no panel (014, 021). */
export type PhoneControls = {
  fill: (() => void) | null
  jump: (to: JumpTarget) => void
  auto: boolean
  setAuto: (on: boolean) => void
}

/** The screen after sending follows the application (2026-11-25): its status and, when asked again, what for. */
function verdictOf(a: Application | null): Verdict | undefined {
  if (!a) return undefined
  if (a.status === "verified" || a.status === "rejected") return { status: a.status, asked: [] }
  if (a.status === "need-info") return { status: "need-info", asked: openRequest(a)?.blocks ?? [] }
  return { status: "in-review", asked: [] }
}

export function App({ onApplication, latest, accountOf, onAccount, embedded = false, onControls, autoFill = false }: {
  onApplication?: (application: Application) => void
  /** The newest version of an application, from the demo's store: the client shows it when it is its own. */
  latest?: (id: string) => Application | undefined
  embedded?: boolean
  onControls?: (controls: PhoneControls) => void
  /** Auto-fill on from the start: the demo, where nobody should have to type (decision 022). */
  autoFill?: boolean
  /** The demo's store (035): the client's account as the bank holds it, the operator's decisions in it. */
  accountOf?: (owner: string) => Account | undefined
  /** Every change of the client's account, for the store. */
  onAccount?: (account: Account) => void
}) {
  const [step, setStep] = useState<Step>({ at: "welcome" })
  const [response, setResponse] = useState<Response>("success")
  const [run, setRun] = useState(0)
  const [kyc, setKyc] = useState<Kyc | null>(null)
  const [start, setStart] = useState<KycStart | undefined>()
  // Back from verification leads to where it was entered from: «Account created», or Home for a client who logged in.
  const [loggedIn, setLoggedIn] = useState(false)
  // Whose account it is: known once the e-mail is verified or the client has logged in.
  const [email, setEmail] = useState("")
  const [application, setApplication] = useState<Application | null>(null)
  // The account exists from the start and stays locked until the application is verified (decision 023).
  const [ownAccount, setOwnAccount] = useState<Account>(() => newAccount("A-0001", ""))
  // The store's version wins, as for the application: it holds the operator's decisions on reviews (035).
  const account = (ownAccount.owner && accountOf?.(ownAccount.owner)) || ownAccount
  const accountNow = useRef(account)
  useLayoutEffect(() => { accountNow.current = account })
  /** Every change of the account: here, and in the store when there is one. A function gets the newest account. */
  const setAccount = useCallback((next: Account | ((a: Account) => Account)) => {
    const value = typeof next === "function" ? next(accountNow.current) : next
    accountNow.current = value
    setOwnAccount(value)
    onAccount?.(value)
  }, [onAccount])
  // Send (decision 027): the linked phone, whether Find friends was offered, the stars; kept between visits.
  const [phone, setPhone] = useState<string | null>(null)
  const [offered, setOffered] = useState(false)
  const [favourites, setFavourites] = useState<string[]>(FAVOURITES)
  // The eye on the card (032), and the requests this client made, which the prototype has paid a few seconds later.
  const [hidden, setHidden] = useState(false)
  // The client's picture (036): none at first; chosen in Profile from a few generated faces, or removed there.
  const [photo, setPhoto] = useState<string | null>(null)
  const [autoPay, setAutoPay] = useState<string[]>([])
  const [phoneEl, setPhoneEl] = useState<HTMLElement | null>(null)

  const [motion, setMotion] = useState(true)
  const [auto, setAuto] = useState(autoFill)
  const [fill, setFill] = useState<(() => void) | null>(null)
  const register = useCallback((fn: () => void) => {
    setFill(() => fn)
    return () => setFill((now) => (now === fn ? null : now))
  }, [])

  // The verification flow and the bank load right after the first paint (decision 031).
  useEffect(() => { preload() }, [])
  useEffect(() => {
    document.documentElement.dataset.motion = motion ? "on" : "off"
  }, [motion])
  // Auto-fill waits for the screen to arrive, so it is seen filling.
  useEffect(() => {
    if (!auto || !fill) return
    const t = setTimeout(fill, 450)
    return () => clearTimeout(t)
  }, [auto, fill])

  // The store's version wins: it holds the operator's decision.
  const current = application ? (latest?.(application.id) ?? application) : null
  const firstName = (k: Kyc | null) => k?.personal?.firstName ?? ""

  // The gate (decision 023): the moment the application is verified, here or by the demo's operator, the account
  // opens, once, through the model.
  const verified = current?.status === "verified"
  useEffect(() => {
    if (!verified) return
    setAccount((a) => {
      const opened = move({ ...a, owner: a.owner || email }, { type: "open", at: new Date().toISOString() })
      return opened.ok ? opened.account : a
    })
  }, [verified, email])
  const name = kyc?.personal?.firstName ?? ""
  const goHome = () => setStep({ at: "home", name })
  const fullName = [kyc?.personal?.firstName, kyc?.personal?.lastName].filter(Boolean).join(" ")


  function send(given: Kyc, confirmedAt: string) {
    const sent = toApplication(given, email, confirmedAt)
    setKyc(given)
    setApplication(sent)
    onApplication?.(sent)
  }

  /** Sending again: the asked blocks as they are now, through the model's `resend`. */
  function sendAgain(given: Kyc) {
    if (!current) return
    const asked = openRequest(current)?.blocks ?? []
    const fresh = toApplication(given, email, new Date().toISOString())
    const changes = Object.fromEntries(asked.map((block) => [block, fresh[block]]))
    const result = transition(current, { type: "resend", at: new Date().toISOString(), changes })
    // The screen offers Send Again only with every asked block redone: a refusal is a fault of the screen.
    if (!result.ok) throw new Error(result.error)
    setKyc(given)
    setApplication(result.application)
    onApplication?.(result.application)
  }

  /** The prototype panel's «Operator answers», for the client alone: what the back-office would decide. */
  function answer(action: Action | null) {
    if (!current || !action) return
    const result = transition(current, action)
    if (result.ok) setApplication(result.application)
  }

  /** Prototype «Jump to»: a new client, at a part of the flow, with the earlier parts filled in (synthetic data). */
  function jump(to: JumpTarget) {
    const now = new Date().toISOString()
    setLoggedIn(false)
    setRun(run + 1)
    setPhone(null)
    setOffered(false)
    setFavourites(FAVOURITES)
    setHidden(false)
    setPhoto(null)
    setAutoPay([])
    if (to === "bank") {
      // A verified client with a month of history (decision 023): the application verified through the model, the
      // account built by the model's own moves.
      const done = doneAll(now)
      const verifiedNow = transition(toApplication(done, TEST_LOGIN.email, now), { type: "verify", at: now, by: OPERATOR })
      if (!verifiedNow.ok) throw new Error(verifiedNow.error)
      setKyc(done)
      setEmail(TEST_LOGIN.email)
      setApplication(verifiedNow.application)
      setAccount(exampleAccount(TEST_LOGIN.email, now))
      setStart(undefined)
      setStep({ at: "home", name: done.personal?.firstName ?? "" })
      return
    }
    setKyc(to === "personal-hub" ? doneIdentity(now) : to === "summary" ? doneAll(now) : null)
    setEmail(to === "welcome" ? "" : TEST_LOGIN.email)
    setApplication(null)
    setAccount(newAccount("A-0001", to === "welcome" ? "" : TEST_LOGIN.email))
    setStart(to === "welcome" ? undefined : to)
    setStep(to === "welcome" ? { at: "welcome" } : { at: "kyc" })
  }

  // Every render: «Fill This Screen» follows the screen, and «Jump to» starts the next run.
  // No «Receive a Large Transfer» (036): the bank's monitoring is reached through the app, a contact paying a request.
  useEffect(() => onControls?.({ fill, jump, auto, setAuto }))

  // For the client alone (035): the newest review the bank decides on, and its decisions from the panel.
  const deciding = [...account.reviews].reverse().find(needsDecision)
  function decideReview(type: "review-clear" | "review-ask" | "review-restrict" | "review-lift") {
    const target = type === "review-lift" ? account.reviews.find((r) => r.id === account.restriction?.review) : deciding
    if (!target) return
    setAccount((a) => {
      const done = move(a, { type, review: target.id, at: new Date().toISOString(), by: OPERATOR, note: "Decided from the prototype panel" })
      return done.ok ? done.account : a
    })
  }

  return (
    <ResponseContext.Provider value={response}>
      <AutofillContext.Provider value={register}>
      <div className="flex min-h-dvh flex-col items-center sm:gap-(--nb-section-gap) sm:bg-surface-panel sm:p-(--nb-block-p)">
        <PhoneScreenContext.Provider value={phoneEl}>
        <ToastProvider>
        <main
          ref={setPhoneEl}
          key={run}
          className="group/app relative isolate flex h-dvh w-full flex-col overflow-hidden bg-surface-page has-[[data-camera]]:bg-surface-panel sm:h-211 sm:w-97.5 sm:rounded-(--nb-radius-block) sm:shadow-card"
        >
          <BackgroundLines />
          {/* Opaque, and the content fades in under it: nothing scrolls under «9:41» (2026-11-30). */}
          <img src={statusBar} alt="" aria-hidden className="pointer-events-none relative z-10 hidden h-11 w-full shrink-0 bg-surface-page group-has-[[data-camera]]/app:bg-transparent sm:block" />
          {/* The fade is the page's fill over the content's top 12 px, not a mask on the scroll area: a mask makes it
              the glass blocks' backdrop root, and their blur then never sees the lines behind (2026-11-30). */}
          <div aria-hidden className="pointer-events-none relative z-10 -mb-3 h-3 shrink-0 bg-linear-to-b from-surface-page to-transparent group-has-[[data-camera]]/app:hidden" />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-[env(safe-area-inset-top)] [scrollbar-width:none]">
            <Suspense fallback={<ScreenSkeleton shape={skeletonFor(step.at)} />}>
            {step.at === "welcome" && <Welcome onStart={() => setStep({ at: "create" })} onLogIn={() => setStep({ at: "login" })} />}
            {step.at === "login" && <LogIn onBack={() => setStep({ at: "welcome" })} onLoggedIn={(who) => { setEmail(who); setLoggedIn(true); setStep({ at: "kyc" }) }} />}
            {step.at === "create" && (
              <CreateAccount onBack={() => setStep({ at: "welcome" })} onCreated={(email) => setStep({ at: "verify", email })} />
            )}
            {step.at === "verify" && (
              <VerifyEmail email={step.email} onBack={() => setStep({ at: "create" })} onVerified={() => { setEmail(step.email); setStep({ at: "created" }) }} />
            )}
            {step.at === "created" && <AccountCreated onContinue={() => setStep({ at: "kyc" })} />}
            {step.at === "kyc" && (
              <KycFlow
                initial={kyc}
                start={start}
                onExit={(k) => {
                  setKyc(k)
                  setStart(undefined)
                  setStep(loggedIn ? { at: "home", name: k.personal?.firstName ?? "" } : { at: "created" })
                }}
                onLater={(k) => { setKyc(k); setStart(undefined); setStep({ at: "home", name: k.personal?.firstName ?? "" }) }}
                onSubmit={send}
                onHome={(k) => setStep({ at: "home", name: k.personal?.firstName ?? "" })}
                verdict={verdictOf(current)}
              />
            )}
            {step.at === "home" && (
              <BankHome
                name={step.name}
                seed={photo ?? undefined}
                account={account}
                application={current}
                onContinue={() => setStep({ at: "kyc" })}
                onSendAgain={() => setStep({ at: "resend" })}
                onAppealApplication={() => setStep({ at: "appeal-application" })}
                onAddMoney={() => setStep({ at: "add-money" })}
                hidden={hidden}
                onToggleHidden={() => setHidden(!hidden)}
                onHistory={() => setStep({ at: "history" })}
                onSend={() => setStep({ at: "send" })}
                onRequest={() => setStep({ at: "request" })}
                onAccount={setAccount}
                onAnswerReview={(r) => setStep({ at: "source-of-funds", review: r.id })}
                onAppealReview={(r) => setStep({ at: "appeal", review: r.id })}
                onCard={() => setStep({ at: "card" })}
                onOpen={(t) => setStep({ at: "details", id: t.id, from: "home" })}
              />
            )}
            {step.at === "card" && <CardScreen account={account} hidden={hidden} onToggleHidden={() => setHidden(!hidden)} onAccount={setAccount} onOpen={(t) => setStep({ at: "details", id: t.id, from: "card" })} />}
            {(step.at === "send" || step.at === "request") && (
              <SendFlow
                key={step.at === "send" ? `send-${step.to ?? ""}` : "request"}
                mode={step.at}
                to={step.at === "send" ? step.to : undefined}
                onRequested={(a, r) => { setAccount(a); setAutoPay((ids) => [...ids, r.id]) }}
                account={account}
                onAccount={setAccount}
                phone={phone}
                onPhone={setPhone}
                offered={offered}
                onOffered={() => setOffered(true)}
                favourites={favourites}
                onFavourite={(id) => setFavourites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]))}
                onExit={goHome}
                onReceipt={(t) => setStep({ at: "details", id: t.id, from: "home" })}
                onAddMoney={() => setStep({ at: "add-money" })}
              />
            )}
            {step.at === "add-money" && (
              <AddMoney account={account} holder={fullName} onBack={goHome} onAdded={setAccount} onDone={goHome} />
            )}
            {step.at === "history" && (
              <History account={account} hidden={hidden} onBack={goHome} onOpen={(t) => setStep({ at: "details", id: t.id, from: "history" })} onAddMoney={() => setStep({ at: "add-money" })} />
            )}
            {step.at === "source-of-funds" && (() => {
              const r = account.reviews.find((x) => x.id === step.review)
              return r ? <SourceOfFunds account={account} review={r} onAccount={setAccount} onBack={goHome} onDone={goHome} /> : null
            })()}
            {step.at === "appeal" && (() => {
              const r = account.reviews.find((x) => x.id === step.review)
              return r ? <AskForReview account={account} review={r} onAccount={setAccount} onBack={goHome} onDone={goHome} /> : null
            })()}
            {step.at === "appeal-application" && current && (
              <AskToLookAgain
                lede="Tell us why your application should be accepted. A person at the bank reads it and answers here."
                max={APPEAL_MAX}
                onBack={goHome}
                onDone={goHome}
                onSend={(note) => {
                  // The client asks to look again at a rejection (2026-11-25): through the model, into the store.
                  const result = transition(current, { type: "appeal", at: new Date().toISOString(), note })
                  if (!result.ok) return result.error
                  setApplication(result.application)
                  onApplication?.(result.application)
                  return null
                }}
              />
            )}
            {step.at === "spending" && <Spending account={account} hidden={hidden} onOpen={(t) => setStep({ at: "details", id: t.id, from: "spending" })} />}
            {step.at === "link-phone" && (
              <PhoneLinking current={phone ?? undefined} onBack={() => setStep({ at: "profile" })} onLinked={(p) => { setPhone(p); setOffered(true) }} onDone={() => setStep({ at: "profile" })} />
            )}
            {step.at === "profile" && (
              <Profile
                name={fullName}
                email={email}
                phone={phone}
                account={account}
                application={current}
                onContinue={() => setStep({ at: "kyc" })}
                onSendAgain={() => setStep({ at: "resend" })}
                onAppeal={() => setStep({ at: "appeal-application" })}
                onLinkPhone={() => setStep({ at: "link-phone" })}
                photo={photo}
                onPhoto={setPhoto}
                onLogOut={() => jump("welcome")}
              />
            )}
            {step.at === "details" && (() => {
              const t = account.ledger.find((x) => x.id === step.id)
              const back = () => (step.from === "home" ? goHome() : setStep({ at: step.from }))
              return t ? <TransactionDetails transaction={t} request={account.requests.find((r) => r.paidBy === t.id)} onBack={back} onSendTo={account.status === "open" ? (to) => setStep({ at: "send", to }) : undefined} /> : null
            })()}
            {step.at === "resend" && current && kyc && (
              <KycFlow
                initial={kyc}
                asked={openRequest(current)?.blocks ?? []}
                onExit={(k) => setStep({ at: "home", name: firstName(k) })}
                onLater={(k) => setStep({ at: "home", name: firstName(k) })}
                onSubmit={(k) => sendAgain(k)}
                onHome={(k) => setStep({ at: "home", name: firstName(k) })}
                verdict={verdictOf(current)}
              />
            )}
            </Suspense>
          </div>
          {(TABS as readonly string[]).includes(step.at) && (
            <BottomNav items={NAV} current={step.at} onSelect={(id) => (id === "home" ? goHome() : setStep({ at: id as "card" | "spending" | "profile" }))} className="relative z-10 shrink-0 pb-[env(safe-area-inset-bottom)]" />
          )}
          <Toaster container={phoneEl} />
          <RequestPayer account={account} autoPay={autoPay} onAccount={setAccount} />
          <div aria-hidden className="pointer-events-none relative z-10 hidden h-8.5 shrink-0 items-center justify-center bg-surface-page group-has-[[data-camera]]/app:bg-transparent sm:flex">
            <span className="h-1.25 w-33.5 rounded-full bg-fg-primary" />
          </div>
        </main>
        </ToastProvider>
        </PhoneScreenContext.Provider>

        {!embedded && (
          <PrototypePanel
            fill={fill}
            auto={auto}
            onAuto={setAuto}
            motion={motion}
            onMotion={setMotion}
            response={response}
            onResponse={setResponse}
            onJump={jump}
            onAnswer={current?.status === "in-review" || (current && appealWaiting(current)) ? (a) => answer(operatorAnswer(a)) : null}
            answers={current && appealWaiting(current) ? ["reopen", "keep-rejected"] : ["verify", "ask", "reject"]}
            onReview={deciding ? (d) => decideReview(d === "clear" ? "review-clear" : d === "ask" ? "review-ask" : "review-restrict") : null}
            onLift={account.restriction ? () => decideReview("review-lift") : null}
          />
        )}
      </div>
      </AutofillContext.Provider>
    </ResponseContext.Provider>
  )
}
