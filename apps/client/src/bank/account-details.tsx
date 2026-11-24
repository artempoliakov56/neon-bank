/*
 * This account's details for a bank transfer, with Copy on the numbers (decisions 024, 032): on Add Money and in the
 * profile, the same rows. The numbers are invented and fail the ABA check (024).
 */
import { useEffect, useState } from "react"
import { accountDetails } from "@neon/case"
import { Button } from "@neon/ui/components/button"
import { DetailList } from "@neon/ui/components/detail-list"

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

export function AccountDetails({ accountId, holder }: { accountId: string; holder: string }) {
  const details = accountDetails(accountId)
  return (
    <DetailList
      items={[
        ["Name", holder || "—"],
        ["Account number", <Copyable key="a" text={details.accountNumber} label="account number" />],
        ["Routing number", <Copyable key="r" text={details.routingNumber} label="routing number" grouped={false} />],
        ["Bank", details.bank],
      ]}
    />
  )
}
