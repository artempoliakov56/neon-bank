/*
 * The client's bank account. It exists from the start and stays locked until the application is verified; the
 * moment it is, here or by the demo's operator, the account opens, once, through the model. In the demo the store's
 * version wins (`accountOf`): it holds the operator's decisions on reviews, and every change goes to it (`onAccount`).
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { move, needsDecision, newAccount, type Account } from "@neon/case"
import { OPERATOR } from "@/prototype-operator"

export type AccountState = ReturnType<typeof useAccount>
export type ReviewDecision = "review-clear" | "review-ask" | "review-restrict" | "review-lift"

export function useAccount({ accountOf, onAccount, verified, email }: {
  accountOf?: (owner: string) => Account | undefined
  onAccount?: (account: Account) => void
  verified: boolean
  email: string
}) {
  const [ownAccount, setOwnAccount] = useState<Account>(() => newAccount("A-0001", ""))
  const account = (ownAccount.owner && accountOf?.(ownAccount.owner)) || ownAccount
  // The newest account and listener, read when a change is made: `setAccount` stays one function for good.
  const accountNow = useRef(account)
  const onAccountNow = useRef(onAccount)
  useLayoutEffect(() => {
    accountNow.current = account
    onAccountNow.current = onAccount
  })

  /** Every change of the account: here, and in the store when there is one. A function gets the newest account. */
  const setAccount = useCallback((next: Account | ((a: Account) => Account)) => {
    const value = typeof next === "function" ? next(accountNow.current) : next
    accountNow.current = value
    setOwnAccount(value)
    onAccountNow.current?.(value)
  }, [])

  useEffect(() => {
    if (!verified) return
    setAccount((a) => {
      const opened = move({ ...a, owner: a.owner || email }, { type: "open", at: new Date().toISOString() })
      return opened.ok ? opened.account : a
    })
  }, [verified, email, setAccount])

  // The prototype panel's operator, for the client alone: the newest review the bank decides on.
  const deciding = [...account.reviews].reverse().find(needsDecision)
  function decideReview(type: ReviewDecision) {
    const target = type === "review-lift" ? account.reviews.find((r) => r.id === account.restriction?.review) : deciding
    if (!target) return
    setAccount((a) => {
      const done = move(a, { type, review: target.id, at: new Date().toISOString(), by: OPERATOR, note: "Decided from the prototype panel" })
      return done.ok ? done.account : a
    })
  }

  return { account, setAccount, deciding, decideReview }
}
