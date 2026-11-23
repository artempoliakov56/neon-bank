/*
 * The back-office (decisions 013, 015, 016, 020): the queue, and the application screen at `?case=NB-…`. No network,
 * nothing stored but the prototype's switches and the queue's view for the tab.
 * The examples are a scene frozen at EXAMPLES_NOW; their clock runs on from it, so a decision is dated a few seconds
 * after it, not at it. An application from the client (the demo, slice 5) will run on the real clock.
 * The prototype's strip on top says how the server answers and what it holds (decisions 019, 020).
 */
import { EXAMPLES_NOW, OPERATORS } from "@neon/case/examples"
import { CaseProvider } from "./application/parts.tsx"
import { Opening } from "./application/opening.tsx"
import { AllDocuments } from "./application/variants/all-documents.tsx"
import { PrototypeStrip, ResponseProvider, useHeld } from "./prototype.tsx"
import { QueueScreen } from "./queue/queue-screen.tsx"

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
  const held = useHeld()
  const id = new URLSearchParams(window.location.search).get("case")
  if (id === null) return <QueueScreen />
  const application = held.find((a) => a.id === id)
  if (!application) return <QueueScreen missing={id} />
  return (
    <Opening id={application.id}>
      <CaseProvider application={application} now={EXAMPLES_NOW} clock={exampleClock} operator={OPERATORS[0]!}>
        <AllDocuments />
      </CaseProvider>
    </Opening>
  )
}
