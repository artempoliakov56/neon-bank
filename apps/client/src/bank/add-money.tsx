/*
 * Add Money (decision 024): how a new account is really topped up, by a bank transfer from the client's own account
 * at another bank. The screen gives this account's details to copy, and says it is waiting.
 * The prototype's convention, said in the decision: the transfer arrives by itself a few seconds after the details
 * are shown ($500.00 from «Example Bank»), so whoever clicks through never meets a dead end; Fill This Screen makes
 * it arrive at once. It arrives through the model, once per visit: the id is made when the screen opens.
 * The details load through the prototype's server: a skeleton, an error with Try Again, or the details.
 */
import { useCallback, useEffect, useRef, useState } from "react"
import { accountDetails, balance, formatMoney, move, OWN_BANK, PROTOTYPE_TRANSFER, type Account } from "@neon/case"
import { Alert } from "@neon/ui/components/alert"
import { Button } from "@neon/ui/components/button"
import { Card, CardContent } from "@neon/ui/components/card"
import { DetailList } from "@neon/ui/components/detail-list"
import { EmptyState } from "@neon/ui/components/empty-state"
import { Skeleton } from "@neon/ui/components/skeleton"
import { Spinner } from "@neon/ui/components/spinner"
import { useAutofill, useRespond } from "@/prototype"
import { Screen } from "@/screen"

const newId = () => `T-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
const groups = (digits: string) => digits.replace(/(\d{4})(?=\d)/g, "$1 ")

/** A value with its Copy action, which says «Copied» for two seconds. */
function Copyable({ text, label, grouped = true }: { text: string; label: string; grouped?: boolean }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])
  return (
    <span className="flex items-center justify-between gap-2">
      <span className="tabular-nums">{grouped ? groups(text) : text}</span>
      <Button variant="action" aria-label={copied ? `${label} copied` : `Copy ${label}`} onClick={() => { void navigator.clipboard?.writeText(text).catch(() => {}); setCopied(true) }}>
        {copied ? "Copied" : "Copy"}
      </Button>
    </span>
  )
}

export function AddMoney({ account, holder, onBack, onAdded, onDone }: {
  account: Account
  /** The client's full name, as another bank asks for it. */
  holder: string
  onBack: () => void
  onAdded: (account: Account) => void
  onDone: () => void
}) {
  const respond = useRespond()
  const [state, setState] = useState<"loading" | "error" | "ready">("loading")
  const [arrived, setArrived] = useState<{ amount: number; balance: number } | null>(null)
  const id = useRef(newId())
  const latest = useRef(account)
  useEffect(() => { latest.current = account })
  const details = accountDetails(account.id)

  const load = useCallback(async () => {
    setState("loading")
    setState((await respond()) === "success" ? "ready" : "error")
  }, [respond])
  // Once, as the screen opens; Try Again asks again (the switch changes the next answer only, decision 009).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load() }, [])

  const arrive = useCallback(() => {
    const result = move(latest.current, { type: "top-up", id: id.current, at: new Date().toISOString(), amount: PROTOTYPE_TRANSFER.amount })
    // A refusal here can only be «duplicate»: it already arrived on this visit.
    if (!result.ok) return
    onAdded(result.account)
    setArrived({ amount: PROTOTYPE_TRANSFER.amount, balance: balance(result.account) })
  }, [onAdded])
  useEffect(() => {
    if (state !== "ready" || arrived) return
    const t = setTimeout(arrive, PROTOTYPE_TRANSFER.seconds * 1000)
    return () => clearTimeout(t)
  }, [state, arrived, arrive])
  useAutofill(() => { if (state === "ready" && !arrived) arrive() })

  return (
    <Screen
      onBack={onBack}
      title="Add Money"
      lede="Send money from your account at another bank to these details."
      actions={arrived ? <Button block onClick={onDone}>Done</Button> : undefined}
    >
      {state === "loading" && (
        <div aria-busy="true" aria-label="Loading your account details" className="flex flex-col gap-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-5 w-2/3" />
            </div>
          ))}
        </div>
      )}
      {state === "error" && (
        <EmptyState tone="error" role="alert" title="Your account details did not load" actions={<Button variant="secondary" onClick={load}>Try Again</Button>}>
          Nothing has changed on your account.
        </EmptyState>
      )}
      {state === "ready" && (
        <>
          <Card variant="outlined" aria-label="Your account details">
            <CardContent>
              <DetailList
                items={[
                  ["Name", holder || "—"],
                  ["Account number", <Copyable key="a" text={details.accountNumber} label="account number" />],
                  ["Routing number", <Copyable key="r" text={details.routingNumber} label="routing number" grouped={false} />],
                  ["Bank", details.bank],
                ]}
              />
            </CardContent>
            {!arrived && (
              // On the card, not on the bare background, whose lines would cross it (decision 026).
              <CardContent>
                <p role="status" className="flex items-center gap-2 text-sm text-fg-secondary">
                  <Spinner />
                  Waiting for your transfer. It usually arrives in minutes.
                </p>
              </CardContent>
            )}
          </Card>
          {arrived && (
            <Alert tone="success" title={`${formatMoney(arrived.amount)} arrived`}>
              From your account at {OWN_BANK.name}. Your balance is {formatMoney(arrived.balance)}.
            </Alert>
          )}
        </>
      )}
    </Screen>
  )
}
