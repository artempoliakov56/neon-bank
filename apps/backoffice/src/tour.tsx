/*
 * The back-office's own tour (decision 036): the demo's, shortened for the back-office alone, where there is no phone.
 * Open an application in review, check its parts, send the verdict; then Jonas Pavyzdys's alert from the examples
 * (035): open it, compare, decide. Started from the strip's «Tour»; never on its own, so the back-office's checks and
 * a returning operator see the page as it is.
 */
import { needsDecision, type Review } from "@neon/case"
import { Tour, type TourStep } from "@neon/ui/components/coachmark"
import { useAccounts } from "./prototype.tsx"

type State = { search: string; ready: boolean; badge: string; alert?: Review }

const visible = (selector: string) => [...document.querySelectorAll(selector)].find((e) => e.getClientRects().length > 0) ?? null
const tab = (name: string) => [...document.querySelectorAll("nav[aria-label=Sections] a")].find((a) => a.textContent?.startsWith(name)) ?? null
const onCase = (s: State) => new URLSearchParams(s.search).has("case")

const STEPS: TourStep<State>[] = [
  {
    id: "open", n: 1, title: "Open an application",
    why: "The queue: in review, the one waiting longest first.",
    target: (s) => (onCase(s) ? tab("Applications") : visible("[data-case] a")),
    done: (s) => onCase(s) && s.badge === "In review",
  },
  {
    id: "check", n: 2, title: "Check each part",
    why: "Compare it with the document, choose Approve or Reject, then Confirm.",
    target: () => [...document.querySelectorAll("[data-part]")].find((p) => [...p.querySelectorAll("button[data-slot=button]")].at(-1)?.textContent?.startsWith("Confirm")) ?? null,
    side: "left",
    done: (s) => onCase(s) && (s.ready || s.badge !== "In review"),
  },
  {
    id: "verdict", n: 3, title: "Send the verdict",
    why: "The status follows from the three checks.",
    target: () => visible("footer[data-decision] button[data-slot=button]"), side: "top",
    done: (s) => onCase(s) && s.badge !== "In review",
  },
  {
    id: "alerts", n: 4, title: "An alert: open it",
    why: "The bank's monitoring flagged a large payment to Jonas Pavyzdys.",
    target: (s) => (new URLSearchParams(s.search).has("alerts") && s.alert ? visible(`[data-alert="${s.alert.id}"]`)?.querySelector("a") ?? null : tab("Alerts")),
    done: (s) => Boolean(s.alert && (!needsDecision(s.alert) || new URLSearchParams(s.search).get("alert") === s.alert.id)),
  },
  {
    id: "decide", n: 5, title: "Decide on the alert",
    why: "Compare with what the client declared, then Ask, Clear or Restrict.",
    target: () => document.querySelector("section[aria-labelledby=known]"), side: "right",
    done: (s) => Boolean(s.alert && !needsDecision(s.alert)),
  },
  {
    id: "end", title: "That is the back-office",
    why: "The demo shows the client's phone beside it, over one store.",
    target: () => visible("aside[aria-label=Prototype] button[data-tour]"), finish: "Done",
  },
]

export function BackOfficeTour({ onEnd }: { onEnd: (how: "skipped" | "finished") => void }) {
  const { accounts } = useAccounts()
  // Jonas's large money in (035): the example alert the tour decides.
  const alertNow = accounts.flatMap((a) => a.reviews).find((r) => r.rule === "large-in")
  const read = (): State => ({
    search: window.location.search,
    ready: Boolean(document.querySelector("footer[data-decision][data-ready]")),
    badge: document.querySelector("header:has(h1) [data-slot=badge]")?.textContent ?? "",
    alert: alertNow,
  })
  return <Tour steps={STEPS} read={read} total={5} onEnd={onEnd} />
}
