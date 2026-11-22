/*
 * 1.3 Log in (mockups 1.3.1–1.3.3 «Welcome back!»).
 * From the mockup: email and password with the lime icons, «Forgot password?» as a lime text action above the
 * buttons, «Log in» and a Face ID button with an edge.
 * Mine: Title Case on the actions; a wrong pair says so without telling which half was wrong (account enumeration);
 * Face ID is simulated by the prototype switch (a web page has no Face ID; a real build would use a passkey);
 * «Forgot password?» says it is not part of this prototype instead of doing nothing.
 */
import { useState } from "react"
import { ScanFaceIcon } from "lucide-react"
import { Button } from "@neon/ui/components/button"
import { Field, FieldDescription, FieldError, FieldGroup } from "@neon/ui/components/field"
import { Input } from "@neon/ui/components/input"
import { KeyIcon, MailIcon } from "@neon/ui/components/icons"
import { NO_CONNECTION, useRespond } from "@/prototype"
import { Screen } from "@/screen"

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)

export function LogIn({ onBack, onLoggedIn }: { onBack: () => void; onLoggedIn: () => void }) {
  const respond = useRespond()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState<"" | "password" | "face">("")
  const [error, setError] = useState("")
  const [forgot, setForgot] = useState(false)

  async function logIn(how: "password" | "face") {
    setBusy(how)
    setError("")
    const answer = await respond()
    setBusy("")
    if (answer === "success") return onLoggedIn()
    if (answer === "no-response") return setError(NO_CONNECTION)
    setError(how === "face" ? "Face ID did not recognise you. Log in with your password" : "Wrong email or password")
  }

  return (
    <Screen
      onBack={onBack}
      title="Welcome Back!"
      actions={
        <>
          <Button variant="link" className="self-center no-underline" onClick={() => setForgot(true)}>Forgot Password?</Button>
          {forgot && <FieldDescription className="text-center">Password reset is not part of this prototype</FieldDescription>}
          <Button block disabled={!isEmail(email) || password === "" || busy !== ""} loading={busy === "password"} onClick={() => logIn("password")}>
            Log In
          </Button>
          <Button block variant="secondary" disabled={busy !== ""} loading={busy === "face"} onClick={() => logIn("face")}>
            <ScanFaceIcon aria-hidden className="size-6" />
            Face ID
          </Button>
        </>
      }
    >
      <FieldGroup>
        <Field data-invalid={Boolean(error) || undefined}>
          <Input
            id="login-email"
            type="email"
            icon={<MailIcon />}
            placeholder="Enter your email"
            aria-label="Email"
            autoComplete="username"
            value={email}
            aria-invalid={(Boolean(error) && error !== NO_CONNECTION) || undefined}
            onChange={(e) => { setEmail(e.target.value); setError("") }}
            onClear={() => setEmail("")}
          />
        </Field>
        <Field data-invalid={Boolean(error) || undefined}>
          <Input
            id="login-password"
            type="password"
            icon={<KeyIcon />}
            placeholder="Enter your password"
            aria-label="Password"
            autoComplete="current-password"
            value={password}
            aria-invalid={(Boolean(error) && error !== NO_CONNECTION) || undefined}
            onChange={(e) => { setPassword(e.target.value); setError("") }}
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>
      </FieldGroup>
    </Screen>
  )
}
