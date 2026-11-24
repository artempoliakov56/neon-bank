/*
 * The back-office (decisions 013, 015, 016, 020, 035): the queue, the application screen at `?case=NB-…`, the alerts
 * at `?alerts` and one at `?alert=RV-…`. No network,
 * nothing stored but the prototype's switches and the queue's view for the tab.
 * The examples are a scene frozen at EXAMPLES_NOW; their clock runs on from it, so a decision is dated a few seconds
 * after it, not at it. An application from the client (the demo, slice 5) will run on the real clock.
 * The prototype's strip on top says how the server answers and what it holds (decisions 019, 020).
 * `store`: the demo's one store (decision 021); the page then moves between the queue and a case without loading.
 */
import { useState } from "react"
import type { Store } from "@neon/case"
import { OPERATORS } from "@neon/case/examples"
import { CaseProvider } from "./application/parts.tsx"
import { Opening } from "./application/opening.tsx"
import { AllDocuments } from "./application/variants/all-documents.tsx"
import { useSearch } from "./navigation.ts"
import { PrototypeStrip, ResponseProvider, useHeld, useTime } from "./prototype.tsx"
import { QueueScreen } from "./queue/queue-screen.tsx"
import { AlertScreen } from "./alerts/alert-screen.tsx"
import { AlertsScreen } from "./alerts/alerts-screen.tsx"
import { BackOfficeTour } from "./tour.tsx"

export function App({ store }: { store?: Store } = {}) {
  // Alone, a short tour from the strip's «Tour» (036); in the demo the page around has its own.
  const [tour, setTour] = useState(0)
  return (
    <ResponseProvider store={store}>
      <PrototypeStrip onTour={store ? undefined : () => setTour((n) => n + 1)} />
      <Page />
      {tour > 0 && <BackOfficeTour key={tour} onEnd={() => setTour(0)} />}
    </ResponseProvider>
  )
}

function Page() {
  const held = useHeld()
  const { now, clock } = useTime()
  const search = new URLSearchParams(useSearch())
  // Alerts (035): the second section, and one alert.
  const alert = search.get("alert")
  if (alert !== null) return <AlertScreen key={alert} id={alert} />
  if (search.has("alerts")) return <AlertsScreen />
  const id = search.get("case")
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
