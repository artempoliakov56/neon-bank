/*
 * The demo's guided tour (decision 036): for someone who opens the demo for the first time, what to press, when and
 * why, at the moment it matters. Each step waits for what it asks (the application arrives, the case opens, the
 * parts are confirmed, the verdict is sent, the account opens, the alert arrives, the alert is decided) and moves on
 * by itself; the kit's Tour does the waiting. It reads the page's one store and both documents: the back-office is
 * in this page, the phone in its frame. A verdict that asks the client again sends the tour to the phone and back.
 */
import { needsDecision, type Application, type Review, type Store } from "@neon/case"
import { Tour, type Rect, type TourStep } from "@neon/ui/components/coachmark"

type State = {
  /** The phone's application: the one in the store that the scene did not start with. */
  phone?: Application
  search: string
  /** The decision bar has a verdict to send. */
  ready: boolean
  /** The review the bank's monitoring opened on the phone's account, the newest. */
  alert?: Review
}

const visible = (selector: string) => [...document.querySelectorAll(selector)].find((e) => e.getClientRects().length > 0) ?? null
const controls = (label: string) =>
  [...document.querySelectorAll("[aria-label=\"The phone's prototype controls\"] button")].find((b) => b.textContent?.trim() === label) ?? null
const tab = (name: string) => [...document.querySelectorAll("nav[aria-label=Sections] a")].find((a) => a.textContent?.startsWith(name)) ?? null

/** A control inside the phone's frame, measured on this page: the frame's place plus the control's, at its scale. */
function inPhone(label: string) {
  return (): Rect | null => {
    const frame = document.querySelector<HTMLIFrameElement>("iframe[title=\"The client's phone\"]")
    const doc = frame?.contentDocument
    if (!frame || !doc) return null
    const outer = frame.getBoundingClientRect()
    const scale = outer.width / frame.offsetWidth
    const inner = [...doc.querySelectorAll("button")].find((b) => b.textContent?.trim() === label)?.getBoundingClientRect()
    if (!inner) return { x: outer.x, y: outer.y, width: outer.width, height: outer.height }
    return { x: outer.x + inner.x * scale, y: outer.y + inner.y * scale, width: inner.width * scale, height: inner.height * scale }
  }
}

const caseOpen = (s: State) => Boolean(s.phone && new URLSearchParams(s.search).get("case") === s.phone.id)
const rowOf = (id: string) => visible(`[data-case="${id}"]`)?.querySelector("a") ?? tab("Applications")

const STEPS: TourStep<State>[] = [
  {
    id: "send", n: 1, title: "Send an application",
    why: "Fill each screen, or jump to Check Your Details and Submit.",
    target: () => controls("Fill This Screen"), side: "right",
    done: (s) => Boolean(s.phone),
  },
  {
    id: "open", n: 2, title: "It arrived: open it",
    why: "The phone's application is in the operator's queue now.",
    target: (s) => (s.phone ? rowOf(s.phone.id) : null),
    done: (s) => s.phone?.status !== "in-review" || caseOpen(s),
  },
  {
    id: "check", n: 3, title: "Check each part",
    why: "Compare it with the document, choose Approve or Reject, then Confirm.",
    target: (s) => (caseOpen(s) ? [...document.querySelectorAll("[data-part]")].find((p) => [...p.querySelectorAll("button[data-slot=button]")].at(-1)?.textContent?.startsWith("Confirm")) ?? null : s.phone ? rowOf(s.phone.id) : null),
    side: "left",
    done: (s) => s.phone?.status !== "in-review" || (caseOpen(s) && s.ready),
  },
  {
    id: "verdict", n: 4, title: "Send the verdict",
    why: "The status follows from the three checks; the phone gets it at once.",
    target: () => visible("footer[data-decision] button[data-slot=button]"), side: "top",
    done: (s) => s.phone?.status !== "in-review",
    next: (s) => (s.phone?.status === "need-info" ? "answer" : s.phone?.status === "rejected" ? "closed" : "large"),
  },
  {
    id: "answer", n: 4, title: "The client answers",
    why: "On the phone: Send Again with only what was asked. Then decide again.",
    target: () => inPhone("Send Again"), side: "right",
    done: (s) => s.phone?.status === "in-review",
    next: () => "check",
  },
  {
    id: "closed", n: 4, title: "Rejected: the client is told",
    why: "To see the bank open, start again and verify this time.",
    target: () => visible("header [data-start-again]"),
  },
  {
    id: "large", n: 5, title: "The bank opened: money arrives",
    why: "The account is open. Bring it $12,000.00 from a stranger.",
    target: () => controls("Receive a Large Transfer"), side: "right",
    done: (s) => Boolean(s.alert),
  },
  {
    id: "alerts", n: 6, title: "An alert: open it",
    why: "The bank's monitoring flagged the large payment for a look.",
    target: (s) => (new URLSearchParams(s.search).has("alerts") && s.alert ? visible(`[data-alert="${s.alert.id}"]`)?.querySelector("a") ?? null : tab("Alerts")),
    done: (s) => Boolean(s.alert && (!needsDecision(s.alert) || new URLSearchParams(s.search).get("alert") === s.alert.id)),
  },
  {
    id: "decide", n: 7, title: "Decide on the alert",
    why: "Compare with what the client declared, then Ask, Clear or Restrict.",
    target: () => document.querySelector("section[aria-labelledby=known]"), side: "right",
    done: (s) => Boolean(s.alert && !needsDecision(s.alert)),
  },
  {
    id: "end", title: "That is the whole loop",
    why: "Tour in the header shows it again; Start Again resets the page.",
    target: () => visible("header button[data-tour]"), finish: "Done",
  },
]

export function DemoTour({ store, scene, onEnd }: { store: Store; scene: Set<string>; onEnd: (how: "skipped" | "finished") => void }) {
  const read = (): State => {
    const phone = [...store.all()].reverse().find((a) => !scene.has(a.id))
    const reviews = phone ? (store.account(phone.email)?.reviews ?? []) : []
    return {
      phone,
      search: window.location.search,
      ready: Boolean(document.querySelector("footer[data-decision][data-ready]")),
      alert: reviews.at(-1),
    }
  }
  return <Tour steps={STEPS} read={read} total={7} onEnd={onEnd} />
}
