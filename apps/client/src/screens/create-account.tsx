/*
 * 1.2 Create account (mockups 1.2.1–1.2.4 «Password creation»).
 * From the mockup: email and password fields with lime icons, the strength bar, the three password rules with lime
 * marks, one primary action at the bottom.
 * Mine (UX audit): the consents — Terms of Use and Privacy Policy required, unticked; marketing optional, unticked —
 * instead of two footer links; real error texts; the server's «email taken» answer; the title says what the screen
 * does («Create Your Account», not «Password creation»).
 * Look measured from the mockup (decision 008): the mockups' icons, 8 px strength bar, rules 16 px with 16 px marks.
 */
import { useState } from "react"
import { Button } from "@neon/ui/components/button"
import { Checkbox } from "@neon/ui/components/checkbox"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@neon/ui/components/field"
import { CheckIcon, KeyIcon, MailIcon } from "@neon/ui/components/icons"
import { Input } from "@neon/ui/components/input"
import { Progress } from "@neon/ui/components/progress"
import { NO_CONNECTION, useRespond } from "@/prototype"
import { Screen } from "@/screen"

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
const RULES: [string, (p: string) => boolean][] = [
  ["8 characters minimum", (p) => p.length >= 8],
  ["A number", (p) => /\d/.test(p)],
  ["A symbol", (p) => /[^\p{L}\d\s]/u.test(p)],
]

export function CreateAccount({ onBack, onCreated }: { onBack: () => void; onCreated: (email: string) => void }) {
  const respond = useRespond()
  const [email, setEmail] = useState("")
  const [emailTouched, setEmailTouched] = useState(false)
  const [password, setPassword] = useState("")
  const [terms, setTerms] = useState(false)
  const [news, setNews] = useState(false)
  const [sending, setSending] = useState(false)
  const [serverError, setServerError] = useState("")

  const emailWrong = emailTouched && email !== "" && !isEmail(email)
  const met = RULES.filter(([, ok]) => ok(password)).length
  const ready = isEmail(email) && met === RULES.length && terms

  async function submit() {
    setSending(true)
    setServerError("")
    const answer = await respond()
    setSending(false)
    if (answer === "success") onCreated(email)
    else setServerError(answer === "error" ? "An account with this email already exists. Log in or use another email." : NO_CONNECTION)
  }

  return (
    <Screen
      onBack={onBack}
      title="Create Your Account"
      actions={
        <>
          {serverError && <FieldError>{serverError}</FieldError>}
          <Button block disabled={!ready} loading={sending} onClick={submit}>Continue</Button>
        </>
      }
    >
      <FieldGroup>
        <Field data-invalid={emailWrong || undefined}>
          <Input
            id="email"
            type="email"
            icon={<MailIcon />}
            placeholder="Enter your email"
            aria-label="Email"
            autoComplete="email"
            value={email}
            valid={isEmail(email)}
            aria-invalid={emailWrong || undefined}
            onChange={(e) => { setEmail(e.target.value); setServerError("") }}
            onBlur={() => setEmailTouched(true)}
            onClear={() => setEmail("")}
          />
          {emailWrong && <FieldError>Enter an email like name@example.com</FieldError>}
        </Field>

        <Field>
          <Input
            id="password"
            type="password"
            icon={<KeyIcon />}
            placeholder="Create password"
            aria-label="Password"
            aria-describedby="password-rules"
            autoComplete="new-password"
            value={password}
            valid={met === RULES.length}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Progress value={(met / RULES.length) * 100} aria-label="Password strength" className="mt-1" />
          <ul id="password-rules" className="flex flex-col gap-2">
            {RULES.map(([rule, ok]) => {
              const done = ok(password)
              return (
                <li key={rule} className="flex items-center gap-2 text-base text-fg-secondary">
                  {done ? (
                    <CheckIcon className="size-4 shrink-0 rounded-full bg-(--nb-step-done) text-(color:--nb-step-done-mark)" />
                  ) : (
                    <span aria-hidden className="size-4 shrink-0 rounded-full ring-1 ring-line-input ring-inset" />
                  )}
                  <span>{rule}</span>
                  <span className="sr-only">{done ? "met" : "not met"}</span>
                </li>
              )
            })}
          </ul>
        </Field>

        <Field orientation="horizontal" className="items-start">
          <Checkbox id="terms" className="mt-1" checked={terms} onCheckedChange={(v) => setTerms(Boolean(v))} />
          <FieldLabel htmlFor="terms" className="text-base font-normal">I agree to the Terms of Use and have read the Privacy Policy</FieldLabel>
        </Field>
        <Field orientation="horizontal" className="items-start">
          <Checkbox id="news" className="mt-1" checked={news} onCheckedChange={(v) => setNews(Boolean(v))} />
          <FieldLabel htmlFor="news" className="text-base font-normal">Send me product news and offers (optional)</FieldLabel>
        </Field>
        {!terms && isEmail(email) && met === RULES.length && <FieldDescription>Agree to the Terms of Use to continue</FieldDescription>}
      </FieldGroup>
    </Screen>
  )
}
