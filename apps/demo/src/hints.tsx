/*
 * The demo's hints (decision 036, reshaped by the owner: «a hint at the right moment», not a tour of steps). Only
 * where something happened and the next move is not obvious, above all where the story crosses between the phone
 * and the back-office. Each reads the page's one store and both documents (the back-office is in this page, the
 * phone in its frame) and shows while its moment holds, until «Got It» or until the person does the thing.
 */
import { needsDecision, type Application, type Review, type Store } from "@neon/case"
import { Hints, type Hint, type Rect } from "@neon/ui/components/coachmark"
import type { PhoneControls } from "@/app"

type State = {
  /** The phone's application: the one in the store that the scene did not start with. */
  phone?: Application
  search: string
  /** The review the bank's monitoring opened on the phone's account, the newest. */
  alert?: Review
  /** The phone's prototype controls: a hint may press one. */
  controls: PhoneControls | null
}

const visible = (selector: string) => [...document.querySelectorAll(selector)].find((e) => e.getClientRects().length > 0) ?? null
const tab = (name: string) => [...document.querySelectorAll("nav[aria-label=Sections] a")].find((a) => a.textContent?.startsWith(name)) ?? null
const query = (s: State) => new URLSearchParams(s.search)

/** A button inside the phone's frame, measured on this page (the frame's place plus the button's, at its scale); the
 *  whole phone when the button is not on its screen, or when no label is given. */
function inPhone(label?: string) {
  return (): Rect | null => {
    const frame = document.querySelector<HTMLIFrameElement>("iframe[title=\"The client's phone\"]")
    const doc = frame?.contentDocument
    if (!frame || !doc) return null
    const outer = frame.getBoundingClientRect()
    const scale = outer.width / frame.offsetWidth
    const inner = label ? [...doc.querySelectorAll("button")].find((b) => b.textContent?.trim() === label)?.getBoundingClientRect() : undefined
    if (!inner) return { x: outer.x, y: outer.y, width: outer.width, height: outer.height }
    return { x: outer.x + inner.x * scale, y: outer.y + inner.y * scale, width: inner.width * scale, height: inner.height * scale }
  }
}

const HINTS: Hint<State>[] = [
  {
    // The hand-off phone → back-office: nothing on the phone says that the next move is in the other window.
    id: "sent", title: "A new application",
    why: "The client waits for this review. Open it and decide, to let them into the bank.",
    target: (s) => (s.phone ? visible(`[data-case="${s.phone.id}"]`)?.querySelector("a") ?? tab("Applications") : null),
    when: (s) => s.phone?.status === "in-review" && query(s).get("case") !== s.phone.id && !s.phone.history.some((e) => e.type === "resend"),
    instance: (s) => s.phone?.id ?? "",
  },
  {
    // Back-office → phone: the operator's request is answered on the phone.
    id: "asked", title: "Now it is the client's turn",
    why: "The phone shows what to send again. Carry on there.",
    target: () => inPhone("Send Again"), side: "right",
    when: (s) => s.phone?.status === "need-info",
    instance: (s) => String(s.phone?.history.length ?? 0),
  },
  {
    // On the phone, where the person looks after the verdict, with the next move in the hint (the owner: not a ring
    // around a button under the app). The control under the phone stays, for doing it again.
    id: "verified", title: "The bank opened",
    why: "Try it on the phone, or receive a large transfer and watch monitoring.",
    target: () => inPhone(), side: "right",
    when: (s) => s.phone?.status === "verified" && !s.alert,
    action: (s) => (s.controls?.largeIn ? { label: "Receive a Large Transfer", onPress: s.controls.largeIn } : null),
  },
  {
    // Phone → back-office again: the alert is in another section than the one on screen.
    id: "alert", title: "Monitoring flagged it",
    why: "A large payment from a stranger opened an alert. Open it.",
    // Wherever the operator is: on the list at its row, on an older alert at the banner that names it, else the tab.
    target: (s) =>
      query(s).has("alerts") && s.alert
        ? visible(`[data-alert="${s.alert.id}"]`)?.querySelector("a") ?? null
        : visible("[data-newer-alert] button") ?? tab("Alerts"),
    when: (s) => s.alert?.status === "open" && query(s).get("alert") !== s.alert.id,
    instance: (s) => s.alert?.id ?? "",
  },
  {
    id: "source", title: "The client answers",
    why: "The phone asks where the money came from. Answer there.",
    target: () => inPhone("Answer"), side: "right",
    when: (s) => s.alert?.status === "asked",
    instance: (s) => s.alert?.id ?? "",
  },
  {
    id: "answered", title: "The answer is in",
    why: "The client's answer and document are here. Clear the alert or restrict the account.",
    target: (s) => (s.alert && query(s).get("alert") === s.alert.id ? visible("footer[aria-label=Decision]") : tab("Alerts")), side: "top",
    when: (s) => Boolean(s.alert && s.alert.status === "answered" && needsDecision(s.alert)),
    instance: (s) => s.alert?.id ?? "",
  },
]

export function DemoHints({ store, scene, controls }: { store: Store; scene: Set<string>; controls: PhoneControls | null }) {
  const read = (): State => {
    const phone = [...store.all()].reverse().find((a) => !scene.has(a.id))
    const reviews = phone ? (store.account(phone.email)?.reviews ?? []) : []
    return { phone, search: window.location.search, alert: reviews.at(-1), controls }
  }
  return <Hints hints={HINTS} read={read} />
}
