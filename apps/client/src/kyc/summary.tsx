/*
 * Check Your Details — mine (UX audit, decision 009): everything given, in blocks, each with Edit, before sending;
 * «the information I have provided is true» (mockup 2.11.1) is confirmed here, once, over all of it.
 * In Review — mockup 2.15.1 «Nice job! Personal data submitted», drawn as the success screen, with what happens next
 * as three steps (UX audit: the mockups give no status after submitting).
 * Home — mine: where «Later» and «Go to Home» lead; says what the account can do until it is verified.
 */
import { useRef, useState } from "react"
import { countryName, docTitle, FUNDS, GENDERS, optionLabel } from "@neon/case"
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

function Block({ title, rows, onEdit }: { title: string; rows: Detail[]; onEdit: () => void }) {
  return (
    <Card as="section" variant="outlined" aria-label={title} className="gap-2">
      <CardContent className="flex items-center justify-between gap-2">
        <CardTitle as="h2">{title}</CardTitle>
        <Button variant="action" onClick={onEdit} aria-label={`Edit ${title}`}>Edit</Button>
      </CardContent>
      <CardContent>
        <DetailList items={rows} />
      </CardContent>
    </Card>
  )
}

export function Summary({ kyc, onBack, onEditDocument, onEditPersonal, onEditBackground, onEditAddress, onSubmitted }: {
  kyc: Kyc
  onBack: () => void
  onEditDocument: () => void
  onEditPersonal: () => void
  onEditBackground: () => void
  onEditAddress: () => void
  onSubmitted: (confirmedAt: string) => void
}) {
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
      title="Check Your Details"
      lede="This is what we will check. Edit anything that is not right."
      actions={
        <>
          {error && <FieldError>{error}</FieldError>}
          <Button block disabled={!sure || !kyc.faceCheckedAt} loading={sending} onClick={submit}>Submit</Button>
        </>
      }
    >
      <Block
        title="Identity Document"
        onEdit={onEditDocument}
        rows={[
          ["Document", `${docTitle(d.type)}, ${countryName(d.country)}`],
          ["Number", d.number],
          ["Face check", "Done"],
        ]}
      />
      <Block
        title="Personal Information"
        onEdit={onEditPersonal}
        rows={[
          ["Name", [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ")],
          ["Gender", optionLabel(GENDERS, p.gender)],
          ["Date of birth", p.dateOfBirth],
        ]}
      />
      <Block
        title="Background Information"
        onEdit={onEditBackground}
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

export function Home({ name, status, onContinue }: { name: string; status: "not-started" | "in-review"; onContinue: () => void }) {
  return (
    <Screen title={name ? `Hello, ${name}` : "Hello"}>
      <Card as="section" variant="outlined">
        <CardContent className="flex items-center justify-between gap-2">
          <CardTitle as="h2">Account status</CardTitle>
          {status === "in-review" ? <Badge variant="info">In review</Badge> : <Badge variant="warning">Not verified</Badge>}
        </CardContent>
        <CardContent>
          <p className="text-sm text-fg-secondary">
            {status === "in-review"
              ? "We are checking your details. You can look around; adding money and payments open once you are verified."
              : "Verify your identity to add money, get a card and make payments. It takes about 5 minutes."}
          </p>
        </CardContent>
        {status === "not-started" && (
          <CardContent>
            <Button block onClick={onContinue}>Continue Verification</Button>
          </CardContent>
        )}
      </Card>
    </Screen>
  )
}
