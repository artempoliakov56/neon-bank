/*
 * Playground: every component in both themes and three densities, built only from the kit.
 * A working bench until Storybook arrives (stage 3). Names and data are synthetic.
 */
import { useState } from "react"
import { KeyRoundIcon, MailIcon, SearchIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

function EmailField({ id }: { id: string }) {
  const [value, setValue] = useState("")
  const [touched, setTouched] = useState(false)
  const wrong = touched && value !== "" && !isEmail(value)
  return (
    <Field data-invalid={wrong || undefined}>
      <FieldLabel htmlFor={id}>Email</FieldLabel>
      <Input
        id={id}
        type="email"
        icon={<MailIcon />}
        placeholder="Enter your email"
        value={value}
        valid={isEmail(value)}
        aria-invalid={wrong || undefined}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => setTouched(true)}
      />
      {wrong ? <FieldError>Enter an email like name@example.com</FieldError> : <FieldDescription>We send the code here</FieldDescription>}
    </Field>
  )
}

// Personal information, as on screens 2.10.1–2.10.3: floating labels, a hint under an optional field, an error.
function NameFields({ p }: { p: string }) {
  const [first, setFirst] = useState("")
  const [middle, setMiddle] = useState("")
  const [last, setLast] = useState("111")
  const lastWrong = /[^\p{L}\s'-]/u.test(last)
  return (
    <>
      <Field>
        <Input id={`${p}-first`} label="Name" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} onClear={() => setFirst("")} />
      </Field>
      <Field>
        <Input id={`${p}-middle`} label="Middle name" value={middle} onChange={(e) => setMiddle(e.target.value)} onClear={() => setMiddle("")} />
        <FieldDescription>Required if applicable</FieldDescription>
      </Field>
      <Field data-invalid={lastWrong || undefined}>
        <Input id={`${p}-last`} label="Last name" autoComplete="family-name" value={last} aria-invalid={lastWrong || undefined} valid={!lastWrong && last !== ""} onChange={(e) => setLast(e.target.value)} onClear={() => setLast("")} />
        {lastWrong && <FieldError>Use letters only, as on your ID</FieldError>}
      </Field>
    </>
  )
}

function Panel({ theme, density }: { theme: "light" | "dark"; density: "s" | "m" | "l" }) {
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const p = `${theme}-${density}`
  return (
    <section data-theme={theme} data-density={density} className="flex min-w-0 flex-col gap-(--nb-section-gap) rounded-(--nb-radius-block) bg-surface-page p-(--nb-block-p) shadow-card">
      <header className="flex items-baseline justify-between gap-2">
        <h2 className="text-base font-semibold">{theme === "light" ? "Light" : "Dark"} · density {density.toUpperCase()}</h2>
        <span className="text-xs text-fg-secondary">{theme === "dark" && density === "l" ? "client app" : theme === "light" && density === "m" ? "back-office" : ""}</span>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1500) }}>Verify Identity</Button>
        <Button variant="secondary">Already Have an Account</Button>
        <Button variant="destructive">Reject</Button>
        <Button disabled>Continue</Button>
        <Button variant="ghost">Skip</Button>
        <Button variant="link">Forgot password?</Button>
        <Button variant="secondary" size="icon" aria-label="Search"><SearchIcon /></Button>
      </div>

      <FieldGroup>
        {density !== "s" && <NameFields p={p} />}
        <EmailField id={`${p}-email`} />
        <Field>
          <FieldLabel htmlFor={`${p}-pass`}>Password</FieldLabel>
          <Input id={`${p}-pass`} type="password" icon={<KeyRoundIcon />} placeholder="Create password" />
        </Field>
        <Field data-disabled="true">
          <FieldLabel htmlFor={`${p}-country`}>Country of residence</FieldLabel>
          <Input id={`${p}-country`} defaultValue="Spain" disabled />
          <FieldDescription>Taken from your ID</FieldDescription>
        </Field>
        <Field orientation="horizontal">
          <Checkbox id={`${p}-terms`} checked={agreed} onCheckedChange={(v) => setAgreed(Boolean(v))} />
          <FieldLabel htmlFor={`${p}-terms`}>I agree to the Terms of Use and have read the Privacy Policy</FieldLabel>
        </Field>
      </FieldGroup>

      <div className="flex flex-wrap gap-2">
        <Badge variant="info">In review</Badge>
        <Badge variant="success">Verified</Badge>
        <Badge variant="warning">Need more info</Badge>
        <Badge variant="error">Rejected</Badge>
        <Badge>Tag</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>KYC-20320 · Amara Okafor</CardTitle>
          <CardDescription>Submitted 21 Nov 2026, 14:32</CardDescription>
        </CardHeader>
        <CardContent className="text-fg-secondary">Document matches the selfie. Address proof is older than 3 months.</CardContent>
        <CardFooter className="gap-3">
          <Button>Approve</Button>
          <Button variant="secondary">Request Documents</Button>
        </CardFooter>
      </Card>
    </section>
  )
}

export default function App() {
  return (
    <main className="mx-auto flex max-w-[1400px] flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">NEON BANK components</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Panel theme="light" density="m" />
        <Panel theme="dark" density="l" />
        <Panel theme="light" density="s" />
        <Panel theme="dark" density="m" />
      </div>
    </main>
  )
}
