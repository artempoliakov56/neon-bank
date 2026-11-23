/*
 * History (decision 023, the mockups' «View all»): every transaction, newest first, grouped by day. It loads through
 * the prototype's server: skeleton rows while it loads, an error with Try Again, the list, or nothing yet. Each day is
 * a raised block, and the title sits in the top bar, as a tab's (decision 026).
 */
import { useCallback, useEffect, useState } from "react"
import type { Account, Transaction } from "@neon/case"
import { Button } from "@neon/ui/components/button"
import { Card, CardContent } from "@neon/ui/components/card"
import { EmptyState } from "@neon/ui/components/empty-state"
import { Skeleton } from "@neon/ui/components/skeleton"
import { TransactionList } from "@/bank/transactions"
import { byDay } from "@/bank/words"
import { useRespond } from "@/prototype"
import { Screen } from "@/screen"

export function History({ account, onOpen, onAddMoney }: { account: Account; onOpen: (t: Transaction) => void; onAddMoney: () => void }) {
  const respond = useRespond()
  const [state, setState] = useState<"loading" | "error" | "ready">("loading")
  const load = useCallback(async () => {
    setState("loading")
    const answer = await respond()
    setState(answer === "success" ? "ready" : "error")
  }, [respond])
  // Once, as the screen opens; Try Again asks again. The switch changes the next answer only (decision 009).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load() }, [])

  return (
    // A tab, not a step: its title stands where Home's greeting does, in the top bar (the owner, 2026-11-24).
    <Screen tight lead={<h1 tabIndex={-1} className="text-2xl font-normal outline-none">History</h1>}>
      {state === "loading" && (
        <div aria-busy="true" aria-label="Loading your transactions" className="flex flex-col gap-4">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-11 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      )}
      {state === "error" && (
        <EmptyState tone="error" role="alert" title="Your history did not load" actions={<Button variant="secondary" onClick={load}>Try Again</Button>}>
          Your money is safe; only the list could not be shown.
        </EmptyState>
      )}
      {state === "ready" &&
        (account.ledger.length === 0 ? (
          <EmptyState title="No activity yet" actions={<Button onClick={onAddMoney}>Add Money</Button>}>
            Money you add, send or receive will show here.
          </EmptyState>
        ) : (
          byDay(account.ledger).map((group) => (
            // Each day on the raised surface of Home's Activity: the background's lines never cross the text.
            <Card key={group.day} as="section" aria-label={group.day} className="gap-1">
              <CardContent className="flex flex-col gap-1">
                <h2 className="text-sm text-fg-secondary">{group.day}</h2>
                <TransactionList items={group.items} onOpen={onOpen} />
              </CardContent>
            </Card>
          ))
        ))}
    </Screen>
  )
}
