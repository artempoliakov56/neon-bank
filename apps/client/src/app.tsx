/*
 * The client app: the registration flow (slice 1 of the KYC flow, docs: CONTEXT.md «Next»).
 * On a phone it fills the screen; on a wider screen it sits in a 390 × 844 frame with the prototype switches under it.
 */
import { useState } from "react"
import { Button } from "@neon/ui/components/button"
import { RESPONSES, ResponseContext, type Response } from "@/prototype"
import { AccountCreated } from "@/screens/account-created"
import { CreateAccount } from "@/screens/create-account"
import { VerifyEmail } from "@/screens/verify-email"
import { Welcome } from "@/screens/welcome"

type Step = { at: "welcome" } | { at: "create" } | { at: "verify"; email: string } | { at: "created" }

export function App() {
  const [step, setStep] = useState<Step>({ at: "welcome" })
  const [response, setResponse] = useState<Response>("success")
  const [run, setRun] = useState(0)

  return (
    <ResponseContext.Provider value={response}>
      <div className="flex min-h-dvh flex-col items-center sm:gap-(--nb-section-gap) sm:bg-surface-panel sm:p-(--nb-block-p)">
        <main
          key={run}
          className="flex min-h-dvh w-full flex-col bg-surface-page sm:min-h-0 sm:h-211 sm:w-97.5 sm:overflow-y-auto sm:rounded-(--nb-radius-block) sm:shadow-card"
        >
          {step.at === "welcome" && <Welcome onStart={() => setStep({ at: "create" })} />}
          {step.at === "create" && (
            <CreateAccount onBack={() => setStep({ at: "welcome" })} onCreated={(email) => setStep({ at: "verify", email })} />
          )}
          {step.at === "verify" && (
            <VerifyEmail email={step.email} onBack={() => setStep({ at: "create" })} onVerified={() => setStep({ at: "created" })} />
          )}
          {step.at === "created" && <AccountCreated />}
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
