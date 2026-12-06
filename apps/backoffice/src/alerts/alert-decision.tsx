/*
 * The decision on an alert: Clear; Ask for Source of Funds (the client reads it on the phone); Restrict Account (an
 * internal note required, the client reads what still works); a restriction is lifted, or kept when a new payment
 * joined it, with a note. «The client reads» says what reaches the phone; the note never does.
 * Sent through the prototype's server: the buttons wait; a failure says so with Try Again. After a decision the
 * pressed button is gone, so the card in sight stays where it stood and the focus goes to what the bar says now.
 */
import { useLayoutEffect, useRef, useState, type RefObject } from "react"
import { caseAmount, clientReadsReview, needsDecision, restrictedWithNews, type MoneyAction } from "@neon/case"
import { OPERATORS } from "@neon/case/examples"
import { Alert } from "@neon/ui/components/alert"
import { Button } from "@neon/ui/components/button"
import { Input } from "@neon/ui/components/input"
import { NO_CONNECTION, useAccounts, useRespond, useTime } from "../prototype.tsx"
import type { AlertRow } from "./alerts.ts"

type Decision = "review-clear" | "review-ask" | "review-restrict" | "review-lift"
export type AlertDecision = ReturnType<typeof useAlertDecision>

/**
 * Called before the screen knows the alert exists (`row` may be missing), as hooks must be. `footer` is the bar: the
 * focus goes into it after a decision.
 */
export function useAlertDecision(row: AlertRow | undefined, footer: RefObject<HTMLElement | null>) {
  const { apply } = useAccounts()
  const { clock } = useTime()
  const respond = useRespond()
  const [note, setNote] = useState("")
  const [busy, setBusy] = useState<MoneyAction["type"] | null>(null)
  const [failed, setFailed] = useState<{ type: Decision; message: string } | null>(null)

  const after = useRef<{ card: HTMLElement | null; top: number; retry?: boolean } | null>(null)
  function keepInPlace(retry = false) {
    const card = [...document.querySelectorAll<HTMLElement>("main section")].find((c) => c.getBoundingClientRect().bottom > 96) ?? null
    after.current = { card, top: card?.getBoundingClientRect().top ?? 0, retry }
  }
  const steps = row?.review.history.length ?? 0
  useLayoutEffect(() => {
    const kept = after.current
    if (!kept) return
    after.current = null
    if (kept.card?.isConnected) {
      const moved = kept.card.getBoundingClientRect().top - kept.top
      if (Math.abs(moved) >= 1) window.scrollTo({ top: window.scrollY + moved, behavior: "instant" })
    }
    const bar = footer.current
    const target = kept.retry
      ? [...(bar?.querySelectorAll<HTMLElement>("[role=alert] button") ?? [])].at(-1)
      : // Closed or asked: the line that says so. Restricted: the note, which Lift Restriction needs first.
        (bar?.querySelector<HTMLElement>("[role=status]") ?? bar?.querySelector<HTMLElement>("input"))
    target?.focus({ preventScroll: true })
  }, [steps, failed, footer])

  async function decide(type: Decision) {
    if (busy || !row) return
    setBusy(type)
    setFailed(null)
    const answer = await respond()
    setBusy(null)
    if (answer !== "success") {
      keepInPlace(true)
      return setFailed({ type, message: answer === "error" ? "NEON BANK answered with an error. Nothing was changed." : NO_CONNECTION })
    }
    keepInPlace()
    const done = apply(row.account.owner, { type, review: row.review.id, at: clock(), by: OPERATORS[0]!, note })
    if (!done.ok) {
      keepInPlace(true)
      return setFailed({ type, message: done.error })
    }
    setNote("")
  }

  return { note, setNote, busy, failed, decide }
}

export function AlertDecisionBar({ row, decision, footerRef }: { row: AlertRow; decision: AlertDecision; footerRef: RefObject<HTMLElement | null> }) {
  const { review: r, account, transaction: t } = row
  const { note, setNote, busy, failed, decide } = decision
  const restricted = r.status === "restricted"
  const deciding = needsDecision(r) && !restricted
  const news = restrictedWithNews(r)
  const needsNote = note.trim() === ""
  const reads = clientReadsReview({ ...r, status: "asked" }, t, caseAmount(account, r).text)
  const readsRestricted = clientReadsReview({ ...r, status: "restricted" }, t, "")

  return (
    <footer ref={footerRef} aria-label="Decision" className="sticky bottom-0 z-10 border-t border-line-subtle bg-surface-card px-(--nb-page-px) py-3">
      <div className="mx-auto flex max-w-400 flex-col gap-3">
        {failed && <Alert role="alert" tone="error" title="The decision was not sent" action={<Button variant="secondary" onClick={() => decide(failed.type)}>Try Again</Button>}>{failed.message}</Alert>}
        {deciding || restricted ? (
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-64 flex-[1_1_20rem]">
              <Input id="alert-note" label={restricted || !needsNote ? "Internal note" : "Internal note (required to restrict)"} value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} />
            </div>
            {deciding ? (
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" loading={busy === "review-clear"} disabled={Boolean(busy)} onClick={() => decide("review-clear")}>Clear</Button>
                <Button loading={busy === "review-ask"} disabled={Boolean(busy)} onClick={() => decide("review-ask")}>Ask for Source of Funds</Button>
                <Button variant="destructive" loading={busy === "review-restrict"} disabled={Boolean(busy) || needsNote} onClick={() => decide("review-restrict")}>Restrict Account</Button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {news && <Button variant="destructive" loading={busy === "review-restrict"} disabled={Boolean(busy) || needsNote} onClick={() => decide("review-restrict")}>Keep Restricted</Button>}
                <Button loading={busy === "review-lift"} disabled={Boolean(busy) || needsNote} onClick={() => decide("review-lift")}>Lift Restriction</Button>
              </div>
            )}
            <p className="basis-full text-sm text-fg-secondary">
              {restricted ? "The client reads, until it is lifted: " : "Asked, the client reads: "}
              <span className="text-fg-primary">{restricted ? readsRestricted : reads}</span>
            </p>
          </div>
        ) : (
          <p role="status" tabIndex={-1} className="text-sm outline-none focus-visible:focus-ring">{r.status === "asked" ? "Waiting for the client's answer. They read: " + reads : `Cleared. The alert is closed.`}</p>
        )}
      </div>
    </footer>
  )
}
