/*
 * Check Your Details — mine (UX audit, decision 009): everything given, in blocks, each with Edit, before sending;
 * «the information I have provided is true» (mockup 2.11.1) is confirmed here, once, over all of it.
 * In Review — mockup 2.15.1 «Nice job! Personal data submitted», drawn as the success screen, with what happens next
 * as three steps (UX audit: the mockups give no status after submitting).
 * Home — mine: where «Later» and «Go to Home» lead; says what the account can do until it is verified.
 */
import { useState } from "react"
import { LoaderCircleIcon } from "lucide-react"
import { Badge } from "@neon/ui/components/badge"
import { Button } from "@neon/ui/components/button"
import { Checkbox } from "@neon/ui/components/checkbox"
import { Field, FieldError, FieldLabel } from "@neon/ui/components/field"
import { CheckIcon } from "@neon/ui/components/icons"
import { READ_FROM_DOCUMENT, countryName, docTitle, FUNDS, GENDERS } from "@/kyc/data"
import type { Kyc } from "@/kyc/state"
import { NO_CONNECTION, useRespond } from "@/prototype"
import { Screen } from "@/screen"
import { SuccessScreen } from "@/success"

type Row = [string, string]

function Block({ title, rows, onEdit }: { title: string; rows: Row[]; onEdit: () => void }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2 rounded-(--nb-field-radius) border-(length:--nb-field-border-width) border-(color:--nb-field-border) bg-(--nb-field-bg) p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold">{title}</h2>
        <Button variant="link" className="no-underline" onClick={onEdit} aria-label={`Edit ${title}`}>Edit</Button>
      </div>
      <dl className="flex flex-col gap-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-col">
            <dt className="text-sm text-fg-secondary">{k}</dt>
            <dd className="text-base break-words">{v || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const label = (items: { value: string; label: string }[], v: string | null) => items.find((i) => i.value === v)?.label ?? ""

export function Summary({ kyc, onBack, onEditDocument, onEditPersonal, onEditBackground, onEditAddress, onSubmitted }: {
  kyc: Kyc
  onBack: () => void
  onEditDocument: () => void
  onEditPersonal: () => void
  onEditBackground: () => void
  onEditAddress: () => void
  onSubmitted: () => void
}) {
  const respond = useRespond()
  const [sure, setSure] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const p = kyc.personal!, b = kyc.background!, a = kyc.address!

  async function submit() {
    setSending(true)
    setError("")
    const answer = await respond()
    setSending(false)
    if (answer === "success") onSubmitted()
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
          <Button block disabled={!sure || !kyc.docDone || !kyc.faceDone} loading={sending} onClick={submit}>Submit</Button>
        </>
      }
    >
      <Block
        title="Identity Document"
        onEdit={onEditDocument}
        rows={[
          ["Document", `${docTitle(kyc.docType)}, ${countryName(kyc.docCountry)}`],
          ["Number", READ_FROM_DOCUMENT.documentNumber],
          ["Face check", "Done"],
        ]}
      />
      <Block
        title="Personal Information"
        onEdit={onEditPersonal}
        rows={[
          ["Name", [p.firstName, p.middleName, p.lastName].filter(Boolean).join(" ")],
          ["Gender", label(GENDERS, p.gender)],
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
          ["Main source of funds", label(FUNDS, b.funds)],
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
        <Checkbox id="true" className="mt-1" checked={sure} onCheckedChange={(v) => setSure(Boolean(v))} />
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
            {state === "done" && <CheckIcon aria-hidden className="mt-0.5 size-4 shrink-0 rounded-full bg-(--nb-step-done) text-(color:--nb-step-done-mark)" />}
            {state === "now" && <LoaderCircleIcon aria-hidden className="mt-0.5 size-4 shrink-0 animate-spin text-brand-strong" />}
            {state === "later" && <span aria-hidden className="mt-0.5 size-4 shrink-0 rounded-full ring-1 ring-line-input ring-inset" />}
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
      <section className="flex flex-col gap-4 rounded-(--nb-field-radius) border-(length:--nb-field-border-width) border-(color:--nb-field-border) bg-(--nb-field-bg) p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold">Account status</h2>
          {status === "in-review" ? <Badge variant="info">In review</Badge> : <Badge variant="warning">Not verified</Badge>}
        </div>
        <p className="text-sm text-fg-secondary">
          {status === "in-review"
            ? "We are checking your details. You can look around; adding money and payments open once you are verified."
            : "Verify your identity to add money, get a card and make payments. It takes about 5 minutes."}
        </p>
        {status === "not-started" && <Button block onClick={onContinue}>Continue Verification</Button>}
      </section>
    </Screen>
  )
}
