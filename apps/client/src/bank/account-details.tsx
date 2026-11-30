/*
 * This account's details for a bank transfer, a copy icon right after each number (decisions 024, 032; an icon
 * beside the value since 2026-11-25, the owner: the word «Copy» far at the right read as a separate thing): on Add Money and in the
 * profile, the same rows. The numbers are invented and fail the ABA check (024).
 */
import { useEffect, useState } from "react"
import { accountDetails } from "@neon/case"
import { Button } from "@neon/ui/components/button"
import { CheckIcon, CopyIcon } from "@neon/ui/components/icons"
import { DetailList } from "@neon/ui/components/detail-list"

/** Digits in groups for the eye (copy gives them bare): an account number in fours, a routing number in threes, as
 *  American banks print the nine digits (2026-11-30: one was grouped and the other not). */
const groups = (digits: string, size: 3 | 4) => digits.replace(new RegExp(`(\\d{${size}})(?=\\d)`, "g"), "$1 ")

/** A value with its copy icon, which turns into a check for two seconds. The icon has a 44 px target (2026-11-30). */
function Copyable({ text, label, group = 4 }: { text: string; label: string; group?: 3 | 4 }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])
  return (
    <span data-density="s" className="inline-flex items-center gap-1">
      <span className="tabular-nums">{groups(text, group)}</span>
      <Button variant="ghost" size="icon" className="-my-3 size-11 text-(color:--nb-link-fg)" aria-label={copied ? `${label} copied` : `Copy ${label}`} onClick={() => { void navigator.clipboard?.writeText(text).catch(() => {}); setCopied(true) }}>
        {copied ? <CheckIcon className="size-5" /> : <CopyIcon className="size-5" />}
      </Button>
    </span>
  )
}

export function AccountDetails({ accountId, holder }: { accountId: string; holder: string }) {
  const details = accountDetails(accountId)
  return (
    <DetailList
      items={[
        // «Account holder», not «Name»: the name a transfer must carry, not a repeat of the profile's (2026-11-30).
        ["Account holder", holder || "—"],
        ["Account number", <Copyable key="a" text={details.accountNumber} label="account number" />],
        ["Routing number", <Copyable key="r" text={details.routingNumber} label="routing number" group={3} />],
        ["Bank", details.bank],
      ]}
    />
  )
}
