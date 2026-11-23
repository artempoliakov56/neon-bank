/*
 * Check Your Details — mine (UX audit, decision 009): everything given, in blocks, each with Edit, before sending;
 * «the information I have provided is true» (mockup 2.11.1) is confirmed here, once, over all of it.
 * In Review — mockup 2.15.1 «Nice job! Personal data submitted», drawn as the success screen, with what happens next
 * as three steps (UX audit: the mockups give no status after submitting).
 * Home — mine: where «Later» and «Go to Home» lead; says what the account can do until it is verified, and the
 * answer once it came (decision 021): verified; more information, with what to send again; or not verified, in the
 * neutral words of the reason's preset. The operator's notes never reach the phone.
 * Send Again (021) is this same screen with only the asked blocks to redo: each says «Asked again» until it is redone,
 * and the button waits for all of them.
 */
import { useRef, useState } from "react"
import { clientReads, countryName, docTitle, FUNDS, GENDERS, openRequest, optionLabel, type Application, type Block as Part } from "@neon/case"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Card, CardContent, CardTitle } from "@neon/ui/components/card"
import { Checkbox } from "@neon/ui/components/checkbox"
import { DetailList, type Detail } from "@neon/ui/components/detail-list"
import { Field, FieldError, FieldLabel } from "@neon/ui/components/field"
import { StatusMark } from "@neon/ui/components/status-mark"
import type { Kyc } from "@/kyc/state"
import { NO_CONNECTION, useAutofill, useRespond } from "@/prototype"
import { Screen } from "@/screen"
import { SuccessScreen } from "@/success"

/** What a resend asks of a block: nothing (no button, as sent), to redo, or redone. */
type Ask = "none" | "asked" | "redone"

function Block({ title, rows, onEdit, ask, edits }: { title: string; rows: Detail[]; onEdit: () => void; ask?: Ask; edits?: [label: string, onPress: () => void][] }) {
  const buttons = edits ?? [["Edit", onEdit] as [string, () => void]]
  return (
    <Card as="section" variant="outlined" aria-label={title} className="gap-2">
      <CardContent className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex flex-wrap items-center gap-2">
          <CardTitle as="h2">{title}</CardTitle>
          {ask === "asked" && <Badge variant="warning">Asked again</Badge>}
          {ask === "redone" && <Badge variant="success">Updated</Badge>}
        </span>
        {ask !== "none" && (
          <span className="flex flex-wrap gap-2">
            {buttons.map(([label, press]) => (
              <Button key={label} variant="action" onClick={press} aria-label={`${label} ${title}`}>{label}</Button>
            ))}
          </span>
        )}
      </CardContent>
      <CardContent>
        <DetailList items={rows} />
      </CardContent>
    </Card>
  )
}

export function Summary({ kyc, onBack, onEditDocument, onEditFace, onEditPersonal, onEditBackground, onEditAddress, onSubmitted, asked, redone = [] }: {
  kyc: Kyc
  onBack: () => void
  onEditDocument: () => void
  onEditFace?: () => void
  onEditPersonal: () => void
  onEditBackground: () => void
  onEditAddress: () => void
  onSubmitted: (confirmedAt: string) => void
  /** Sending again: the blocks the bank asked for; the rest stays as sent, without Edit. */
  asked?: Part[]
  redone?: Part[]
}) {
  const again = asked !== undefined
  const ask = (...blocks: Part[]): Ask | undefined => {
    if (!asked) return undefined
    const mine = blocks.filter((b) => asked.includes(b))
    if (mine.length === 0) return "none"
    return mine.every((b) => redone.includes(b)) ? "redone" : "asked"
  }
  const allRedone = !asked || asked.every((b) => redone.includes(b))
  const identityEdits: [string, () => void][] | undefined = asked
    ? [...(asked.includes("document") ? [["Rescan", onEditDocument] as [string, () => void]] : []), ...(asked.includes("face") && onEditFace ? [["Redo Face Check", onEditFace] as [string, () => void]] : [])]
    : undefined
  const respond = useRespond()
  // When it was confirmed; null while it is not.
  const [sure, setSure] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  // The disabled button alone lets a second press through until React draws it: that made two applications.
  const waiting = useRef(false)
  const [error, setError] = useState("")
  useAutofill(() => setSure(new Date().toISOString()))
  const d = kyc.document!, p = kyc.personal!, b = kyc.background!, a = kyc.address!

  async function submit() {
    if (!sure || waiting.current) return
    waiting.current = true
    setSending(true)
    setError("")
    const answer = await respond()
    waiting.current = false
    setSending(false)
    if (answer === "success") onSubmitted(sure)
    else setError(answer === "error" ? "We could not send your details. Nothing is lost: try again in a minute." : NO_CONNECTION)
  }

  return (
    <Screen
      onBack={onBack}
      title={again ? "Send Again" : "Check Your Details"}
      lede={again ? "Redo what is marked «Asked again», then send. The rest stays as you sent it." : "This is what we will check. Edit anything that is not right."}
      actions={
        <>
          {error && <FieldError>{error}</FieldError>}
          <Button block disabled={!sure || !kyc.faceCheckedAt || !allRedone} loading={sending} onClick={submit}>{again ? "Send Again" : "Submit"}</Button>
        </>
      }
    >
      <Block
        title="Identity Document"
        onEdit={onEditDocument}
        ask={ask("document", "face")}
        edits={identityEdits}
        rows={[
          ["Document", `${docTitle(d.type)}, ${countryName(d.country)}`],
          ["Number", d.number],
          ["Face check", "Done"],
        ]}
      />
      <Block
        title="Personal Information"
        onEdit={onEditPersonal}
        ask={ask("personal")}
        rows={[
          ["Name", [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ")],
          ["Gender", optionLabel(GENDERS, p.gender)],
          ["Date of birth", p.dateOfBirth],
        ]}
      />
      <Block
        title="Background Information"
        onEdit={onEditBackground}
        ask={ask("background")}
        rows={[
          ["Country of residence", countryName(b.residence)],
          ["Citizenship", countryName(b.citizenship)],
          ["Tax residence and Tax ID", `${countryName(b.taxCountry)}, ${b.taxId}`],
          ["Main source of funds", optionLabel(FUNDS, b.funds)],
          ["Politically exposed person", b.pep ? "Yes" : "No"],
        ]}
      />
      <Block
        title="Residence Address"
        onEdit={onEditAddress}
        ask={ask("address")}
        rows={[
          ["Address", [a.line1, a.line2, a.city, a.region, a.postcode, countryName(a.country)].filter(Boolean).join(", ")],
          ["Proof of address", a.proof?.name ?? ""],
        ]}
      />
      <Field orientation="horizontal" className="items-start">
        <Checkbox id="true" className="mt-1" checked={sure !== null} onCheckedChange={(v) => setSure(v ? new Date().toISOString() : null)} />
        <FieldLabel htmlFor="true" className="text-base font-normal">I confirm that the information I have provided is true and complete</FieldLabel>
      </Field>
    </Screen>
  )
}

const NEXT: [string, "done" | "now" | "later"][] = [
  ["Details sent", "done"],
  ["We check your documents. Usually a few minutes, up to 1 working day", "now"],
  ["Your account is verified: add money, get a card, pay", "later"],
]

export function InReview({ onHome }: { onHome: () => void }) {
  return (
    <SuccessScreen
      title="Nice Job!"
      message="Your details are sent for review"
      note="We will let you know as soon as your account is verified."
      actions={<Button block onClick={onHome}>Go to Home</Button>}
    >
      <ol aria-label="What happens next" className="mt-4 flex flex-col gap-4 self-center">
        {NEXT.map(([text, state]) => (
          <li key={text} className="flex items-start gap-2 text-sm">
            <StatusMark status={state === "done" ? "done" : state === "now" ? "working" : "pending"} className="mt-0.5" />
            <span className={state === "later" ? "text-fg-secondary" : undefined}>{text}</span>
          </li>
        ))}
      </ol>
    </SuccessScreen>
  )
}

/** What the client is asked to send again, in the client's words. */
export const ASKED_WORDS: Record<Part, string> = {
  document: "A clear photo of your identity document",
  face: "The face check",
  personal: "Your personal information",
  background: "Your tax and background answers",
  address: "A proof of address from the last 3 months",
}

const ANSWER = {
  "not-started": { badge: "Not verified", tone: "warning", text: "Verify your identity to add money, get a card and make payments. It takes about 5 minutes." },
  "in-review": { badge: "In review", tone: "info", text: "We are checking your details. You can look around; adding money and payments open once you are verified." },
  "need-info": { badge: "Action needed", tone: "warning", text: "" },
  verified: { badge: "Verified", tone: "success", text: "Your account is verified. You can add money, get a card and make payments." },
  rejected: { badge: "Not verified", tone: "error", text: "" },
} as const

export function Home({ name, application, onContinue, onSendAgain }: { name: string; application: Application | null; onContinue: () => void; onSendAgain: () => void }) {
  const status = application?.status ?? "not-started"
  const answer = ANSWER[status]
  const request = application ? openRequest(application) : null
  const last = application?.history.at(-1)
  // Only the preset's words reach the client: never the operator's note, never the label a suspicion has inside.
  const reads =
    request?.type === "request-info"
      ? clientReads({ request: request.reasons.map((r) => r.preset) })
      : status === "rejected" && last?.type === "reject"
        ? clientReads({ reject: last.reason.preset })
        : []
  return (
    <Screen title={name ? `Hello, ${name}` : "Hello"}>
      <Card as="section" variant="outlined">
        <CardContent className="flex items-center justify-between gap-2">
          <CardTitle as="h2">Account status</CardTitle>
          <Badge variant={answer.tone}>{answer.badge}</Badge>
        </CardContent>
        <CardContent className="flex flex-col gap-3 text-sm text-fg-secondary">
          {answer.text && <p>{answer.text}</p>}
          {reads.map((text) => (
            <p key={text} className="text-fg-primary">{text}</p>
          ))}
          {request?.type === "request-info" && (
            <div className="flex flex-col gap-2">
              <p>Please send again:</p>
              <ul className="flex flex-col gap-1.5">
                {request.blocks.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-fg-primary">
                    <StatusMark status="pending" className="mt-0.5" />
                    {ASKED_WORDS[b]}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {status === "rejected" && <p>We cannot open an account for you now. If you think this is a mistake, contact our support.</p>}
        </CardContent>
        {status === "not-started" && (
          <CardContent>
            <Button block onClick={onContinue}>Continue Verification</Button>
          </CardContent>
        )}
        {status === "need-info" && (
          <CardContent>
            <Button block onClick={onSendAgain}>Send Again</Button>
          </CardContent>
        )}
      </Card>
    </Screen>
  )
}
