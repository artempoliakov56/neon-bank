/*
 * The client app: registration (decision 007), identity verification (decision 009) and a minimal home.
 * On a phone it fills the screen. On a wider screen it sits in a 390 × 844 phone frame, as the mockups draw it: the
 * status bar and the home indicator are drawn only there (a real phone has its own), with the prototype switches
 * under the frame. The thin background lines of the mockups lie behind every screen (decision 008).
 */
import { useState } from "react"
import { Button } from "@neon/ui/components/button"
import backgroundLines from "@/assets/background-lines.svg"
import statusBar from "@/assets/status-bar.svg"
import { DONE_ALL, DONE_IDENTITY } from "@/kyc/fixtures"
import { KycFlow, type KycStart } from "@/kyc/flow"
import type { Kyc } from "@/kyc/state"
import { Home } from "@/kyc/summary"
import { RESPONSES, ResponseContext, type Response } from "@/prototype"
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
  | { at: "home"; name: string; status: "not-started" | "in-review" }

export function App() {
  const [step, setStep] = useState<Step>({ at: "welcome" })
  const [response, setResponse] = useState<Response>("success")
  const [run, setRun] = useState(0)
  const [kyc, setKyc] = useState<Kyc | null>(null)
  const [start, setStart] = useState<KycStart | undefined>()
  // Back from verification leads to where it was entered from: «Account created», or Home for a client who logged in.
  const [loggedIn, setLoggedIn] = useState(false)

  /** Prototype «Jump to»: open a part of the flow with the earlier parts filled in (synthetic data). */
  function jump(to: "welcome" | KycStart) {
    setKyc(to === "personal-hub" ? DONE_IDENTITY : to === "summary" ? DONE_ALL : null)
    setStart(to === "welcome" ? undefined : to)
    setStep(to === "welcome" ? { at: "welcome" } : { at: "kyc" })
    setLoggedIn(false)
    setRun(run + 1)
  }

  return (
    <ResponseContext.Provider value={response}>
      <div className="flex min-h-dvh flex-col items-center sm:gap-(--nb-section-gap) sm:bg-surface-panel sm:p-(--nb-block-p)">
        <main
          key={run}
          className="group/app relative isolate flex min-h-dvh w-full flex-col overflow-hidden bg-surface-page has-[[data-camera]]:bg-surface-panel sm:h-211 sm:min-h-0 sm:w-97.5 sm:rounded-(--nb-radius-block) sm:shadow-card"
        >
          <img src={backgroundLines} alt="" aria-hidden className="pointer-events-none absolute top-0 left-0 -z-10 h-211 w-97.5 max-w-none group-has-[[data-camera]]/app:hidden" />
          <img src={statusBar} alt="" aria-hidden className="hidden h-11 w-full shrink-0 sm:block" />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-[env(safe-area-inset-top)] [scrollbar-width:none]">
            {step.at === "welcome" && <Welcome onStart={() => setStep({ at: "create" })} onLogIn={() => setStep({ at: "login" })} />}
            {step.at === "login" && <LogIn onBack={() => setStep({ at: "welcome" })} onLoggedIn={() => { setLoggedIn(true); setStep({ at: "kyc" }) }} />}
            {step.at === "create" && (
              <CreateAccount onBack={() => setStep({ at: "welcome" })} onCreated={(email) => setStep({ at: "verify", email })} />
            )}
            {step.at === "verify" && (
              <VerifyEmail email={step.email} onBack={() => setStep({ at: "create" })} onVerified={() => setStep({ at: "created" })} />
            )}
            {step.at === "created" && <AccountCreated onContinue={() => setStep({ at: "kyc" })} />}
            {step.at === "kyc" && (
              <KycFlow
                initial={kyc}
                start={start}
                onExit={(k) => {
                  setKyc(k)
                  setStart(undefined)
                  setStep(loggedIn ? { at: "home", name: k.personal?.firstName ?? "", status: "not-started" } : { at: "created" })
                }}
                onLater={(k) => { setKyc(k); setStart(undefined); setStep({ at: "home", name: k.personal?.firstName ?? "", status: "not-started" }) }}
                onHome={(k) => setStep({ at: "home", name: k.personal?.firstName ?? "", status: "in-review" })}
              />
            )}
            {step.at === "home" && <Home name={step.name} status={step.status} onContinue={() => setStep({ at: "kyc" })} />}
          </div>
          <div aria-hidden className="hidden h-8.5 shrink-0 items-center justify-center bg-surface-page group-has-[[data-camera]]/app:bg-transparent sm:flex">
            <span className="h-1.25 w-33.5 rounded-full bg-fg-primary" />
          </div>
        </main>

        <aside aria-label="Prototype" data-density="m" className="hidden flex-wrap items-center justify-center gap-2 sm:flex">
          <span className="text-sm text-fg-secondary">Server answers</span>
          {RESPONSES.map(([r, label]) => (
            <Button key={r} variant={r === response ? "primary" : "secondary"} aria-pressed={r === response} onClick={() => setResponse(r)}>
              {label}
            </Button>
          ))}
        </aside>
        <aside aria-label="Jump to" data-density="m" className="hidden flex-wrap items-center justify-center gap-2 sm:flex">
          <span className="text-sm text-fg-secondary">Jump to</span>
          <Button variant="ghost" onClick={() => jump("welcome")}>Welcome</Button>
          <Button variant="ghost" onClick={() => jump("hub")}>Verification</Button>
          <Button variant="ghost" onClick={() => jump("personal-hub")}>Personal Data</Button>
          <Button variant="ghost" onClick={() => jump("summary")}>Summary</Button>
        </aside>
      </div>
    </ResponseContext.Provider>
  )
}
