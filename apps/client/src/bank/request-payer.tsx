/*
 * The prototype's other side (decisions 032, 033): a contact pays what the client asked of them, a few seconds later,
 * as Add Money's transfer arrives by itself (024). Through the model, once; a cancelled request is never paid. The
 * client hears it as a toast wherever they are in the bank. Draws nothing itself.
 */
import { useEffect, useRef } from "react"
import { findPerson, formatMoney, move, partyName, type Account } from "@neon/case"
import { useToast } from "@neon/ui/components/toast"

/** Seconds from asking to being paid, in the prototype. */
export const REQUEST_PAID_AFTER = 5

export function RequestPayer({ account, autoPay, onAccount }: { account: Account; autoPay: string[]; onAccount: (a: Account) => void }) {
  const toast = useToast()
  // The newest account when a timer fires: another change may have come in between.
  const latest = useRef(account)
  useEffect(() => { latest.current = account })
  const due = account.requests.filter((r) => r.direction === "out" && r.status === "waiting" && autoPay.includes(r.id)).map((r) => r.id).join()

  useEffect(() => {
    if (!due) return
    const timers = due.split(",").map((id) =>
      setTimeout(() => {
        const paid = move(latest.current, { type: "request-paid", id: `T-${id}`, request: id, at: new Date().toISOString() })
        if (!paid.ok) return
        const r = paid.account.requests.find((x) => x.id === id)!
        onAccount(paid.account)
        toast.add({ type: "success", title: `${partyName(findPerson(r.from)!)} paid your request`, description: `+${formatMoney(r.amount)}${r.note ? ` for «${r.note}»` : ""}` })
      }, REQUEST_PAID_AFTER * 1000))
    return () => timers.forEach(clearTimeout)
    // The timers follow the set of requests due, not every change of the account.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [due])
  return null
}
