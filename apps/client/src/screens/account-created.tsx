/*
 * 1.5 Account created (mockup 1.5.1 «Congratulations!»), measured from the mockup (decision 008): the big lime
 * check in two grey rings and the scattered dots around it (the mockup's own vectors), the title, a white 16 px
 * message and a grey 14 px note, centred; one action.
 * Mine (UX audit): one success screen instead of three in a row; the note says what identity verification needs and
 * how long it takes, so the next step is not a surprise; the action names it («Verify Identity», not «Awesome!»).
 */
import { Button } from "@neon/ui/components/button"
import sparkles from "@/assets/sparkles.svg"
import successCheck from "@/assets/success-check.svg"
import { Screen } from "@/screen"

export function AccountCreated({ onContinue }: { onContinue: () => void }) {
  return (
    <Screen actions={<Button block onClick={onContinue}>Verify Identity</Button>}>
      <img src={sparkles} alt="" aria-hidden className="pointer-events-none absolute top-3.25 left-6.25 -z-10 h-148 w-83.25 max-w-none" />
      <div className="flex flex-col items-center gap-16 text-center">
        <img src={successCheck} alt="" aria-hidden className="size-25" />
        <div className="flex flex-col gap-8 px-6">
          <h1 className="text-2xl font-normal">Congratulations!</h1>
          <p className="text-base font-semibold">Your account is created</p>
          <p className="text-sm font-semibold text-fg-secondary">
            Next, verify your identity to use all features: you will need an ID document, a selfie and your address. It
            takes about 5 minutes.
          </p>
        </div>
      </div>
    </Screen>
  )
}
