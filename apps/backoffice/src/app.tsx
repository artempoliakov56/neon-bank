/*
 * The back-office (decisions 013, 015, 016, 020): the queue, and the application screen at `?case=NB-…`. No network,
 * nothing stored but the prototype's switches and the queue's view for the tab.
 * The examples are a scene frozen at EXAMPLES_NOW; their clock runs on from it, so a decision is dated a few seconds
 * after it, not at it. An application from the client (the demo, slice 5) will run on the real clock.
 * The prototype's strip on top says how the server answers and what it holds (decisions 019, 020).
 * `store`: the demo's one store (decision 021); the page then moves between the queue and a case without loading.
 */
import type { Store } from "@neon/case"
import { OPERATORS } from "@neon/case/examples"
import { CaseProvider } from "./application/parts.tsx"
import { Opening } from "./application/opening.tsx"
import { AllDocuments } from "./application/variants/all-documents.tsx"
import { useSearch } from "./navigation.ts"
import { PrototypeStrip, ResponseProvider, useHeld, useTime } from "./prototype.tsx"
import { QueueScreen } from "./queue/queue-screen.tsx"

export function App({ store }: { store?: Store } = {}) {
  return (
    <ResponseProvider store={store}>
      <PrototypeStrip />
      <Page />
    </ResponseProvider>
  )
}

function Page() {
  const held = useHeld()
  const { now, clock } = useTime()
  const id = new URLSearchParams(useSearch()).get("case")
  if (id === null) return <QueueScreen key="queue" />
  const application = held.find((a) => a.id === id)
  if (!application) return <QueueScreen key={`missing-${id}`} missing={id} />
  return (
    <Opening key={id} id={application.id}>
      <CaseProvider application={application} now={now} clock={clock} operator={OPERATORS[0]!}>
        <AllDocuments />
      </CaseProvider>
    </Opening>
  )
}
