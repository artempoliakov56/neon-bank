/*
 * The back-office (decisions 013, 015). Until a layout is chosen it opens on the comparison of four;
 * `?variant=a&case=NB-00000001` is one layout full size. Synthetic applications, no network, nothing stored.
 */
import { EXAMPLES, EXAMPLES_NOW } from "@neon/case/examples"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { CaseProvider } from "./application/parts.tsx"
import { AllDocuments } from "./application/variants/all-documents.tsx"
import { Questions } from "./application/variants/questions.tsx"
import { SideBySide } from "./application/variants/side-by-side.tsx"
import { StepByStep } from "./application/variants/step-by-step.tsx"
import { Compare } from "./compare.tsx"

const LAYOUT = new Map([
  ["a", SideBySide],
  ["b", Questions],
  ["c", StepByStep],
  ["d", AllDocuments],
])

export function App() {
  const query = new URLSearchParams(window.location.search)
  const variant = query.get("variant")
  if (variant === null) return <Compare />

  const Layout = LAYOUT.get(variant)
  const application = EXAMPLES.find((a) => a.id === query.get("case"))
  if (!Layout || !application) {
    return (
      <main className="p-(--nb-page-px)">
        <Card as="section">
          <CardContent>
            <CardTitle as="h2">Nothing at This Address</CardTitle>
            <p className="text-fg-secondary">There is no such layout or application. Open the back-office without an address query to compare the layouts.</p>
          </CardContent>
        </Card>
      </main>
    )
  }
  return (
    <CaseProvider application={application} now={EXAMPLES_NOW}>
      <Layout />
    </CaseProvider>
  )
}
