/*
 * The back-office (decisions 013, 015, 016): the application screen. `?case=NB-00000001` opens one; without it, the
 * list of synthetic applications stands in for the queue until slice 4. No network, nothing stored.
 * The examples are a scene frozen at EXAMPLES_NOW; their clock runs on from it, so a decision is dated a few seconds
 * after it, not at it. An application from the client (the demo, slice 5) will run on the real clock.
 * The prototype's strip on top says how the server answers opening a case and sending a decision (decision 019).
 */
import { EXAMPLES, EXAMPLES_NOW, OPERATORS } from "@neon/case/examples"
import { buttonVariants } from "@neon/ui/components/button"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { fullName } from "./application/checks.ts"
import { CaseProvider } from "./application/parts.tsx"
import { Opening } from "./application/opening.tsx"
import { AllDocuments } from "./application/variants/all-documents.tsx"
import { STATUS } from "./application/view.ts"
import { PrototypeStrip, ResponseProvider } from "./prototype.tsx"

const opened = Date.now()
const exampleClock = () => new Date(Date.parse(EXAMPLES_NOW) + (Date.now() - opened)).toISOString()

export function App() {
  return (
    <ResponseProvider>
      <PrototypeStrip />
      <Page />
    </ResponseProvider>
  )
}

function Page() {
  const id = new URLSearchParams(window.location.search).get("case")
  const application = EXAMPLES.find((a) => a.id === id)
  if (!application) {
    return (
      <main className="mx-auto flex max-w-180 flex-col gap-(--nb-section-gap) p-(--nb-page-px)">
        <h1 className="text-xl font-semibold">Applications</h1>
        {id !== null && <p className="text-fg-secondary">There is no application {id}. Choose one below.</p>}
        <Card as="section" aria-label="Synthetic applications">
          <CardContent>
            <CardTitle as="h2">Synthetic Applications</CardTitle>
          </CardContent>
          <CardContent>
            <ul className="flex flex-col">
              {EXAMPLES.map((a) => (
                <li key={a.id} className="flex flex-wrap items-baseline gap-x-3 border-b border-line-subtle py-2 last:border-b-0">
                  <a href={`?case=${a.id}`} className={buttonVariants({ variant: "link", className: "focus-visible:focus-ring" })}>
                    {fullName(a.personal)}
                  </a>
                  <span className="text-sm text-fg-secondary tabular-nums">{a.id}</span>
                  <span className="text-sm text-fg-secondary">{STATUS[a.status].label}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </main>
    )
  }
  return (
    <Opening id={application.id}>
      <CaseProvider application={application} now={EXAMPLES_NOW} clock={exampleClock} operator={OPERATORS[0]!}>
        <AllDocuments />
      </CaseProvider>
    </Opening>
  )
}
