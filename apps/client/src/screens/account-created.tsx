/*
 * 1.5 Account created (mockup 1.5.1 «Congratulations»).
 * From the mockup: the lime check mark, the success message, one primary action.
 * Mine (UX audit): one success screen instead of three in a row; it says what identity verification needs and how
 * long it takes, so the next step is not a surprise. Verification itself is the next slice of the prototype.
 */
import { CameraIcon, CheckIcon, HouseIcon, IdCardIcon } from "lucide-react"
import { Button } from "@neon/ui/components/button"
import { FieldDescription } from "@neon/ui/components/field"
import { Screen } from "@/screen"

const NEEDS: [typeof IdCardIcon, string, string][] = [
  [IdCardIcon, "Identity document", "Passport, ID card or residence permit"],
  [CameraIcon, "A selfie", "A short video, to match you to the document"],
  [HouseIcon, "Your address", "Where you live now"],
]

export function AccountCreated() {
  return (
    <Screen
      actions={
        <>
          <Button block disabled>Verify Identity</Button>
          <FieldDescription className="text-center">Identity verification is the next part of this prototype</FieldDescription>
        </>
      }
    >
      <div className="flex flex-col items-center gap-4 pt-12 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-brand-fill text-brand-on-fill [&_svg]:size-8">
          <CheckIcon strokeWidth={3} aria-hidden />
        </span>
        <h1 className="text-2xl font-semibold">Account Created</h1>
        <p className="text-base text-fg-secondary">Next, verify your identity to use all features. It takes about 5 minutes.</p>
      </div>
      <ul className="flex flex-col gap-4">
        {NEEDS.map(([Icon, what, detail]) => (
          <li key={what} className="flex items-start gap-3">
            <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-brand-strong" />
            <span className="flex flex-col">
              <span className="text-base font-medium">{what}</span>
              <span className="text-sm text-fg-secondary">{detail}</span>
            </span>
          </li>
        ))}
      </ul>
    </Screen>
  )
}
