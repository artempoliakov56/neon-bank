/*
 * The client app: registration and, next, identity verification (CONTEXT.md «Next»).
 * On a phone it fills the screen. On a wider screen it sits in a 390 × 844 phone frame, as the mockups draw it: the
 * status bar and the home indicator are drawn only there (a real phone has its own), with the prototype switches
 * under the frame. The thin background lines of the mockups lie behind every screen (decision 008).
 */
import { useState } from "react"
import { Button } from "@neon/ui/components/button"
import backgroundLines from "@/assets/background-lines.svg"
import statusBar from "@/assets/status-bar.svg"
import { RESPONSES, ResponseContext, type Response } from "@/prototype"
import { AccountCreated } from "@/screens/account-created"
import { CreateAccount } from "@/screens/create-account"
import { LogIn } from "@/screens/log-in"
import { VerifyEmail } from "@/screens/verify-email"
import { Welcome } from "@/screens/welcome"

type Step = { at: "welcome" } | { at: "login" } | { at: "create" } | { at: "verify"; email: string } | { at: "created" }

export function App() {
  const [step, setStep] = useState<Step>({ at: "welcome" })
  const [response, setResponse] = useState<Response>("success")
  const [run, setRun] = useState(0)

  return (
    <ResponseContext.Provider value={response}>
      <div className="flex min-h-dvh flex-col items-center sm:gap-(--nb-section-gap) sm:bg-surface-panel sm:p-(--nb-block-p)">
        <main
          key={run}
          className="relative isolate flex min-h-dvh w-full flex-col overflow-hidden bg-surface-page sm:h-211 sm:min-h-0 sm:w-97.5 sm:rounded-(--nb-radius-block) sm:shadow-card"
        >
          <img src={backgroundLines} alt="" aria-hidden className="pointer-events-none absolute top-0 left-0 -z-10 h-211 w-97.5 max-w-none" />
          <img src={statusBar} alt="" aria-hidden className="hidden h-11 w-full shrink-0 sm:block" />
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-[env(safe-area-inset-top)]">
            {step.at === "welcome" && <Welcome onStart={() => setStep({ at: "create" })} onLogIn={() => setStep({ at: "login" })} />}
            {step.at === "login" && <LogIn onBack={() => setStep({ at: "welcome" })} onLoggedIn={() => setStep({ at: "created" })} />}
            {step.at === "create" && (
              <CreateAccount onBack={() => setStep({ at: "welcome" })} onCreated={(email) => setStep({ at: "verify", email })} />
            )}
            {step.at === "verify" && (
              <VerifyEmail email={step.email} onBack={() => setStep({ at: "create" })} onVerified={() => setStep({ at: "created" })} />
            )}
            {step.at === "created" && <AccountCreated onContinue={() => setStep({ at: "created" })} />}
          </div>
          <div aria-hidden className="hidden h-8.5 shrink-0 items-center justify-center sm:flex">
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
          <Button variant="ghost" onClick={() => { setStep({ at: "welcome" }); setRun(run + 1) }}>Restart</Button>
        </aside>
      </div>
    </ResponseContext.Provider>
  )
}
