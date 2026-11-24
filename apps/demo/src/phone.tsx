/*
 * The phone's page of the demo (decision 021): the client app, embedded, over the store of the page around it.
 * Sending puts the client's application in the store; every change there (the operator's decision) draws the client
 * again, so Home shows the answer at once. Opened alone, it has a store of its own and works as the client does.
 */
import { StrictMode, useEffect, useState } from "react"
import { createRoot } from "react-dom/client"
import { createStore, type Store } from "@neon/case"
import { App, type PhoneControls } from "@/app"
import "./phone.css"

const parent = window.parent !== window ? (window.parent as Window & { neonStore?: Store; neonPhone?: (controls: PhoneControls) => void }) : undefined
const store: Store = parent?.neonStore ?? createStore()

function Phone() {
  const [, setVersion] = useState(0)
  useEffect(() => store.subscribe(() => setVersion((v) => v + 1)), [])
  // The page around shows «Fill This Screen» and «Jump to» under the phone.
  return <App embedded onApplication={store.upsert} latest={store.get} accountOf={store.account} onAccount={store.putAccount} onControls={parent?.neonPhone} />
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Phone />
  </StrictMode>
)
